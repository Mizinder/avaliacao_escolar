const { Pool } = require('pg');

// Conectar ao banco de dados PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Criar tabelas
const createTables = async () => {
    try {
        // Tabela de usuários (professores, administradores)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                name TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('admin', 'teacher')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabela de alunos
        await pool.query(`
            CREATE TABLE IF NOT EXISTS students (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT,
                student_id TEXT UNIQUE,
                class TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabela de disciplinas
        await pool.query(`
            CREATE TABLE IF NOT EXISTS subjects (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                code TEXT UNIQUE NOT NULL,
                teacher_id INTEGER REFERENCES users(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabela de notas
        await pool.query(`
            CREATE TABLE IF NOT EXISTS grades (
                id SERIAL PRIMARY KEY,
                student_id INTEGER NOT NULL REFERENCES students(id),
                subject_id INTEGER NOT NULL REFERENCES subjects(id),
                grade REAL NOT NULL CHECK (grade >= 0 AND grade <= 10),
                type TEXT NOT NULL CHECK (type IN ('exam', 'homework', 'project')),
                description TEXT,
                date DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Banco de dados e tabelas criados com sucesso!');
    } catch (error) {
        console.error('Erro ao criar tabelas:', error);
    }
};

// Inserir dados de exemplo
const insertSampleData = async () => {
    try {
        const bcrypt = require('bcryptjs');

        // Verificar se já existem usuários
        const userResult = await pool.query('SELECT COUNT(*) as count FROM users');
        if (parseInt(userResult.rows[0].count) === 0) {
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            await pool.query('INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)', [
                'admin@escola.com', hashedPassword, 'Administrador', 'admin'
            ]);

            const teacherPassword = bcrypt.hashSync('prof123', 10);
            await pool.query('INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)', [
                'professor@escola.com', teacherPassword, 'Professor Silva', 'teacher'
            ]);

            console.log('Dados de exemplo inseridos!');
        }
    } catch (error) {
        console.error('Erro ao inserir dados:', error);
    }
};

const initDB = async () => {
    await createTables();
    await insertSampleData();
};

initDB();

module.exports = pool;