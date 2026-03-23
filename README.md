# NotasEscola - Sistema de Avaliação

Sistema web para gerenciamento de notas escolares com frontend em HTML/CSS/JS e backend em Node.js com PostgreSQL.

## Funcionalidades

- Autenticação de usuários (admin/professor)
- Gerenciamento de alunos
- Gerenciamento de disciplinas
- Registro de notas
- Dashboard com visualização de dados

## Instalação Local

1. Instale o Node.js (versão 16 ou superior) de https://nodejs.org

2. Instale as dependências:
   ```
   npm install
   ```

3. Configure o banco de dados PostgreSQL (local ou nuvem)

4. Defina a variável de ambiente DATABASE_URL no arquivo .env:
   ```
   DATABASE_URL=postgresql://usuario:senha@localhost:5432/notasescola
   ```

5. Execute o servidor:
   ```
   npm start
   ```

6. Acesse http://localhost:3000 no navegador

## Deploy na Vercel

1. Crie uma conta na Vercel (vercel.com)

2. Configure um banco de dados PostgreSQL:
   - Use Vercel Postgres (integrado)
   - Ou Neon.tech (gratuito): https://neon.tech
   - Ou Supabase: https://supabase.com

3. No painel da Vercel, adicione a variável de ambiente `DATABASE_URL` com a string de conexão do seu banco PostgreSQL

4. Faça deploy conectando seu repositório Git ou usando Vercel CLI

## Estrutura do Banco de Dados

- **users**: Usuários do sistema (admin/professor)
- **students**: Alunos
- **subjects**: Disciplinas
- **grades**: Notas dos alunos

## Usuários de Exemplo

- Admin: admin@escola.com / admin123
- Professor: professor@escola.com / prof123

## API Endpoints

- `POST /api/login` - Login
- `GET /api/students` - Listar alunos
- `POST /api/students` - Criar aluno
- `GET /api/subjects` - Listar disciplinas
- `GET /api/grades` - Listar notas
- `POST /api/grades` - Registrar nota