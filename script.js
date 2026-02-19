// State management
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// DOM elements
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoDate = document.getElementById('todoDate');
const todoPriority = document.getElementById('todoPriority');
const todoList = document.getElementById('todoList');
const clearAllBtn = document.getElementById('clearAll');
const themeToggle = document.getElementById('themeToggle');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const pendingCount = document.getElementById('pendingCount');

// Initialize app
const init = () => {
    loadTheme();
    renderTodos();
    updateStats();
};

// Add new todo
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    
    if (!text) return;
    
    const todo = {
        id: Date.now(),
        text,
        completed: false,
        dueDate: todoDate.value || null,
        priority: todoPriority.value,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(todo);
    saveTodos();
    renderTodos();
    updateStats();
    todoInput.value = '';
    todoDate.value = '';
    todoPriority.value = 'medium';
});

// Event delegation for todo actions
todoList.addEventListener('click', (e) => {
    const todoItem = e.target.closest('.todo-item');
    if (!todoItem) return;
    
    const id = parseInt(todoItem.dataset.id);
    
    // Toggle completion
    if (e.target.classList.contains('todo-checkbox')) {
        toggleTodo(id);
    }
    
    // Delete todo
    if (e.target.closest('.btn-delete')) {
        deleteTodo(id, todoItem);
    }
    
    // Edit todo
    if (e.target.closest('.btn-edit')) {
        editTodo(id, todoItem);
    }
});

// Toggle todo completion
const toggleTodo = (id) => {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    renderTodos();
    updateStats();
};

// Delete todo with animation
const deleteTodo = (id, element) => {
    element.classList.add('removing');
    setTimeout(() => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        updateStats();
    }, 300);
};

// Edit todo
const editTodo = (id, element) => {
    const todo = todos.find(t => t.id === id);
    const textElement = element.querySelector('.todo-text');
    const currentText = todo.text;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'todo-text';
    input.style.cssText = 'border: 2px solid var(--primary); padding: 5px 10px; border-radius: 6px; background: var(--card-bg); color: var(--text);';
    
    textElement.replaceWith(input);
    input.focus();
    input.select();
    
    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText && newText !== currentText) {
            todos = todos.map(t => 
                t.id === id ? { ...t, text: newText } : t
            );
            saveTodos();
        }
        renderTodos();
        updateStats();
    };
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveEdit();
        if (e.key === 'Escape') renderTodos();
    });
};

// Format date for display
const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateString);
    dueDate.setHours(0, 0, 0, 0);
    
    const isOverdue = dueDate < today;
    const options = { month: 'short', day: 'numeric' };
    
    return {
        formatted: date.toLocaleDateString('en-US', options),
        isOverdue
    };
};

// Clear all todos
clearAllBtn.addEventListener('click', () => {
    if (todos.length === 0) return;
    
    if (confirm('Are you sure you want to delete all tasks?')) {
        todos = [];
        saveTodos();
        renderTodos();
        updateStats();
    }
});

// Filter todos
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

// Render todos based on filter
const renderTodos = () => {
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'completed') return todo.completed;
        if (currentFilter === 'pending') return !todo.completed;
        return true;
    });
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>${currentFilter === 'all' ? 'No tasks yet. Add one above!' : `No ${currentFilter} tasks.`}</p>
            </div>
        `;
        return;
    }
    
    todoList.innerHTML = filteredTodos.map(todo => {
        const dateInfo = formatDate(todo.dueDate);
        return `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-content">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-meta">
                    <span class="priority-badge priority-${todo.priority}">${todo.priority}</span>
                    ${dateInfo ? `<span class="due-date ${dateInfo.isOverdue ? 'overdue' : ''}"><i class="fas fa-calendar"></i> ${dateInfo.formatted}</span>` : ''}
                </div>
            </div>
            <div class="todo-actions">
                <button class="btn-edit" aria-label="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" aria-label="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </li>
    `}).join('');
};

// Update statistics
const updateStats = () => {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
};

// Theme toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

// Load theme
const loadTheme = () => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
};

// Save todos to localStorage
const saveTodos = () => {
    localStorage.setItem('todos', JSON.stringify(todos));
};

// Escape HTML to prevent XSS
const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};

// Initialize app on load
init();
