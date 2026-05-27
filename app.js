
// Application State
let tasks = [];
let searchText = '';

const elements = {
    openAddModalBtn: document.getElementById('openAddModalBtn'),
    saveTaskBtn: document.getElementById('saveTaskBtn'),
    taskForm: document.getElementById('taskForm'),
    taskId: document.getElementById('taskId'),
    taskTitle: document.getElementById('taskTitle'),
    taskCategory: document.getElementById('taskCategory'),
    taskDueDate: document.getElementById('taskDueDate'),
    taskPriority: document.getElementById('taskPriority'),
    taskStatus: document.getElementById('taskStatus'),
    taskDesc: document.getElementById('taskDesc'),
    taskModalLabel: document.getElementById('taskModalLabel'),
    
    // List & Counts
    tasksTableBody: document.getElementById('tasksTableBody'),
    tasksTable: document.getElementById('tasksTable'),
    emptyState: document.getElementById('emptyState'),
    taskCountLabel: document.getElementById('taskCountLabel'),
    searchInput: document.getElementById('searchInput')
};

let bsModalInstance = null;

// sample dadta
const defaultTasks = [
    {
        id: '1',
        title: 'Submit quarterly financial report',
        category: 'Finance',
        dueDate: '2026-06-01',
        priority: 'High',
        status: 'In Progress',
        description: 'Prepare and finalize the spreadsheet with receipts.'
    },
    {
        id: '2',
        title: 'Weekly grocery list prep',
        category: 'Shopping',
        dueDate: '2026-05-30',
        priority: 'Low',
        status: 'To Do',
        description: 'Spinach, almond milk, healthy fruits, chicken breasts.'
    },
    {
        id: '3',
        title: 'Yoga studio session',
        category: 'Health',
        dueDate: '2026-05-28',
        priority: 'Medium',
        status: 'Completed',
        description: 'Complete 40-minute mindful breathing flows.'
    }
];

function loadState() {
    const stored = localStorage.getItem('bootstrap_crud_tasks');
    if (stored) {
        try {
            tasks = JSON.parse(stored);
        } catch (e) {
            tasks = [];
        }
    } else {
        tasks = [...defaultTasks];
        saveState();
    }
}

function saveState() {
    localStorage.setItem('bootstrap_crud_tasks', JSON.stringify(tasks));
}

// READ
function renderTasks() {
    elements.tasksTableBody.innerHTML = '';
    
    // Apply search filter
    const filtered = tasks.filter(task => 
        task.title.toLowerCase().includes(searchText.toLowerCase())
    );
    
    // Update active count label
    elements.taskCountLabel.textContent = `Total Tasks: ${filtered.length}`;
    
    if (filtered.length === 0) {
        elements.tasksTable.style.display = 'none';
        elements.emptyState.style.display = 'block';
        return;
    } else {
        elements.tasksTable.style.display = 'table';
        elements.emptyState.style.display = 'none';
    }
    
    filtered.forEach(task => {
        // Priority Badge styles
        let priorityClass = 'badge bg-secondary';
        if (task.priority === 'High') priorityClass = 'badge badge-high';
        if (task.priority === 'Medium') priorityClass = 'badge badge-medium';
        if (task.priority === 'Low') priorityClass = 'badge badge-low';
        
        // Status Badge style
        let statusClass = 'badge bg-warning text-dark';
        if (task.status === 'In Progress') statusClass = 'badge bg-primary';
        if (task.status === 'Completed') statusClass = 'badge bg-success';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="fw-bold text-dark">${escapeHTML(task.title)}</div>
                <div class="text-muted small text-truncate" style="max-width: 250px;">
                    ${task.description ? escapeHTML(task.description) : '<em>No description.</em>'}
                </div>
            </td>
            <td><span class="badge bg-light text-secondary border px-2 py-1.5">${escapeHTML(task.category)}</span></td>
            <td><i class="bi bi-calendar3 me-1 text-muted"></i>${task.dueDate}</td>
            <td><span class="${priorityClass}">${task.priority}</span></td>
            <td><span class="${statusClass}">${task.status}</span></td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-secondary me-1" onclick="editTask('${task.id}')" title="Edit">
                    <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTask('${task.id}')" title="Delete">
                    <i class="bi bi-trash-fill"></i>
                </button>
            </td>
        `;
        elements.tasksTableBody.appendChild(row);
    });
}

// CREATE / UPDATE SAVE
function saveTask(e) {
    e.preventDefault();
    
    const form = elements.taskForm;
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    const taskIdValue = elements.taskId.value;
    const taskData = {
        title: elements.taskTitle.value.trim(),
        category: elements.taskCategory.value,
        dueDate: elements.taskDueDate.value,
        priority: elements.taskPriority.value,
        status: elements.taskStatus.value,
        description: elements.taskDesc.value.trim()
    };
    
    if (taskIdValue) {
        // Edit Mode
        const idx = tasks.findIndex(t => t.id === taskIdValue);
        if (idx > -1) {
            taskData.id = taskIdValue;
            tasks[idx] = taskData;
        }
    } else {
        // Add Mode
        taskData.id = Date.now().toString();
        tasks.unshift(taskData);
    }
    
    saveState();
    renderTasks();
    
    if (bsModalInstance) {
        bsModalInstance.hide();
    }
}

window.editTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    elements.taskId.value = task.id;
    elements.taskTitle.value = task.title;
    elements.taskCategory.value = task.category;
    elements.taskDueDate.value = task.dueDate;
    elements.taskPriority.value = task.priority;
    elements.taskStatus.value = task.status;
    elements.taskDesc.value = task.description || '';
    
    elements.taskModalLabel.textContent = 'Edit Task Details';
    elements.taskForm.classList.remove('was-validated');
    
    if (bsModalInstance) {
        bsModalInstance.show();
    }
};

// DELETE
window.deleteTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    // Minimal standard browser confirmation dialog
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
        tasks = tasks.filter(t => t.id !== id);
        saveState();
        renderTasks();
    }
};

// Clear form 
function clearForm() {
    elements.taskId.value = '';
    elements.taskForm.reset();
    elements.taskForm.classList.remove('was-validated');
    
    // Set default tomorrow date
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    elements.taskDueDate.value = tomorrow;
    
    elements.taskModalLabel.textContent = 'Create New Task';
}

// Escapes special characters
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Window Event Listeners
window.addEventListener('DOMContentLoaded', () => {
    // Load state
    loadState();

    bsModalInstance = new bootstrap.Modal(document.getElementById('taskModal'));
    
    renderTasks();
    
    elements.openAddModalBtn.addEventListener('click', clearForm);
    elements.saveTaskBtn.addEventListener('click', saveTask);
    
    elements.searchInput.addEventListener('input', (e) => {
        searchText = e.target.value;
        renderTasks();
    });
});
