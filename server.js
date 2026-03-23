const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'notasescola_secret_key'; // Em produção, usar variável de ambiente

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Middleware de autenticação
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        req.user = user;
        next();
    });
};

// Rotas de autenticação
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = userResult.rows[0];

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login realizado com sucesso',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rotas protegidas
app.get('/api/students', authenticateToken, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM students ORDER BY name');
        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar alunos:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.post('/api/students', authenticateToken, async (req, res) => {
    const { name, email, student_id, class: studentClass } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    try {
        const result = await db.query(`
            INSERT INTO students (name, email, student_id, class)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `, [name, email, student_id, studentClass]);

        res.status(201).json({
            id: result.rows[0].id,
            name,
            email,
            student_id,
            class: studentClass
        });
    } catch (error) {
        if (error.code === '23505') { // unique_violation
            res.status(400).json({ error: 'Email ou ID do aluno já existe' });
        } else {
            console.error('Erro ao criar aluno:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    }
});

app.get('/api/subjects', authenticateToken, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT s.*, u.name as teacher_name
            FROM subjects s
            LEFT JOIN users u ON s.teacher_id = u.id
            ORDER BY s.name
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar disciplinas:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.get('/api/grades', authenticateToken, async (req, res) => {
    const { student_id, subject_id } = req.query;

    try {
        let query = `
            SELECT g.*, s.name as student_name, sub.name as subject_name
            FROM grades g
            JOIN students s ON g.student_id = s.id
            JOIN subjects sub ON g.subject_id = sub.id
        `;
        let params = [];
        let paramIndex = 1;

        if (student_id) {
            query += ` WHERE g.student_id = $${paramIndex}`;
            params.push(student_id);
            paramIndex++;
        }

        if (subject_id) {
            query += student_id ? ' AND' : ' WHERE';
            query += ` g.subject_id = $${paramIndex}`;
            params.push(subject_id);
        }

        query += ' ORDER BY g.date DESC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar notas:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.post('/api/grades', authenticateToken, async (req, res) => {
    const { student_id, subject_id, grade, type, description, date } = req.body;

    if (!student_id || !subject_id || grade === undefined || !type || !date) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    if (grade < 0 || grade > 10) {
        return res.status(400).json({ error: 'Nota deve estar entre 0 e 10' });
    }

    try {
        const result = await db.query(`
            INSERT INTO grades (student_id, subject_id, grade, type, description, date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
        `, [student_id, subject_id, grade, type, description, date]);

        res.status(201).json({
            id: result.rows[0].id,
            student_id,
            subject_id,
            grade,
            type,
            description,
            date
        });
    } catch (error) {
        console.error('Erro ao registrar nota:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para servir o index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});