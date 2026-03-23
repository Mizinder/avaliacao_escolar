let currentUser = null;
let currentToken = null;

function showHome() {
    document.getElementById('home').classList.remove('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

function showLogin() {
    document.getElementById('home').classList.add('hidden');
    document.getElementById('login').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('home').classList.add('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('user-name').textContent = currentUser.name;
    loadDashboard();
}

function showRegister() {
    alert('Funcionalidade em desenvolvimento');
}

async function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Preencha todos os campos');
        return;
    }

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            currentToken = data.token;
            currentUser = data.user;
            alert('Login realizado com sucesso!');
            showDashboard();
        } else {
            alert(data.error || 'Erro no login');
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro de conexão. Verifique se o servidor está rodando.');
    }
}

async function loadDashboard() {
    if (!currentToken) return;

    try {
        // Carregar alunos
        const studentsResponse = await fetch('/api/students', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (studentsResponse.ok) {
            const students = await studentsResponse.json();
            displayStudents(students);
        }

        // Carregar disciplinas
        const subjectsResponse = await fetch('/api/subjects', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (subjectsResponse.ok) {
            const subjects = await subjectsResponse.json();
            displaySubjects(subjects);
        }

        // Carregar notas
        const gradesResponse = await fetch('/api/grades', {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (gradesResponse.ok) {
            const grades = await gradesResponse.json();
            displayGrades(grades);
        }
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
    }
}

function displayStudents(students) {
    const container = document.getElementById('students-list');
    container.innerHTML = '<h3>Alunos</h3>';
    if (students.length === 0) {
        container.innerHTML += '<p>Nenhum aluno cadastrado.</p>';
        return;
    }

    const ul = document.createElement('ul');
    students.forEach(student => {
        const li = document.createElement('li');
        li.textContent = `${student.name} - ${student.class || 'Sem turma'}`;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

function displaySubjects(subjects) {
    const container = document.getElementById('subjects-list');
    container.innerHTML = '<h3>Disciplinas</h3>';
    if (subjects.length === 0) {
        container.innerHTML += '<p>Nenhuma disciplina cadastrada.</p>';
        return;
    }

    const ul = document.createElement('ul');
    subjects.forEach(subject => {
        const li = document.createElement('li');
        li.textContent = `${subject.name} (${subject.code}) - Prof: ${subject.teacher_name || 'Não atribuído'}`;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

function displayGrades(grades) {
    const container = document.getElementById('grades-list');
    container.innerHTML = '<h3>Notas Recentes</h3>';
    if (grades.length === 0) {
        container.innerHTML += '<p>Nenhuma nota cadastrada.</p>';
        return;
    }

    const ul = document.createElement('ul');
    grades.slice(0, 10).forEach(grade => {
        const li = document.createElement('li');
        li.textContent = `${grade.student_name} - ${grade.subject_name}: ${grade.grade} (${grade.type})`;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

function logout() {
    currentUser = null;
    currentToken = null;
    showHome();
}

showHome();