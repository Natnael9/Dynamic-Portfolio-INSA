const body = document.querySelector("body"),
header = document.querySelector("header"),
SidebarOpen = document.getElementById("SidebarOpen"),
SidebarClose = document.getElementById("SidebarClose");

if (SidebarOpen) {
    SidebarOpen.addEventListener("click", () => {
        body.classList.add("active");
    });
}

if (SidebarClose) {
    SidebarClose.addEventListener("click", () => {
        body.classList.remove("active");
    });
}

if (body && header) {
    body.addEventListener("click", (e) => {
        const clickedelement = e.target;
        if (clickedelement !== header && !header.contains(clickedelement)) {
            body.classList.remove("active");
        }
    });
}

// Global state
let bioData = {};
let experiences = [];
let projects = [];
const isAdmin = !!localStorage.getItem('adminToken');

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    if (isAdmin) {
        document.getElementById('bio-edit-container').style.display = 'block';
        document.getElementById('add-exp-btn').style.display = 'inline-block';
        document.getElementById('add-proj-btn').style.display = 'inline-block';
        document.getElementById('admin-nav-item').style.display = 'none';
        document.getElementById('logout-nav-item').style.display = 'inline-block';
    }
});

function logout(e) {
    if (e) e.preventDefault();
    localStorage.removeItem('adminToken');
    window.location.reload();
}

async function fetchData() {
    try {
        const res = await fetch('/api/data');
        const data = await res.json();
        
        bioData = data.bio || {};
        experiences = data.experiences || [];
        projects = data.projects || [];
        
        renderBio();
        renderExperiences();
        renderProjects();
    } catch (err) {
        console.error('Failed to fetch data', err);
    }
}

function renderBio() {
    if(bioData.title) document.getElementById('bio-title').innerText = bioData.title;
    if(bioData.subtitle) document.getElementById('bio-subtitle').innerText = bioData.subtitle;
    if(bioData.description) document.getElementById('bio-desc').innerText = bioData.description;
}

function renderExperiences() {
    const container = document.getElementById("experience-container");
    container.innerHTML = experiences.map(exp => `
        <div class="experience-card">
            <h1>${exp.title}</h1>
            <p>${exp.description}</p>
            ${isAdmin ? `
            <div style="text-align:center; margin-top:10px;">
                <button class="admin-card-btn" onclick="openModal('editExperience', '${exp._id}')">Edit</button>
                <button class="admin-card-btn" onclick="deleteExperience('${exp._id}')" style="background-color:#ff4444;">Delete</button>
            </div>
            ` : ''}
        </div>
    `).join('');
}

function renderProjects() {
    const projectContainer = document.getElementById("project-container");
    projectContainer.innerHTML = projects.map(e => `
        <div class="experience-card" ${!isAdmin ? `onclick="openRepo('${e.url}')"` : ''}>
            <img src="${e.img_url || ''}" alt="">
            <h1>${e.title}</h1>
            <p>${e.description}</p>
            <div class="project-links">
                <img src="Images/github.png" alt="GitHub" class="icon" onclick="event.stopPropagation(); openRepo('${e.url}')">
                ${e.website ? `<img src="Images/internet.png" alt="Live Demo" class="icon" onclick="event.stopPropagation(); openRepo('${e.website}')">` : ""}
            </div>
            ${isAdmin ? `
            <div style="text-align:center; margin-top:10px;">
                <button class="admin-card-btn" onclick="openModal('editProject', '${e._id}')">Edit</button>
                <button class="admin-card-btn" onclick="deleteProject('${e._id}')" style="background-color:#ff4444;">Delete</button>
            </div>
            ` : ''}
        </div>
    `).join('');
}

function openRepo(url) {
    if(url) window.open(url, "_blank");
}

// --- Admin Modal Logic ---
const modal = document.getElementById('admin-modal');
const modalFields = document.getElementById('modal-fields');
let currentAction = null;
let currentId = null;

function closeModal() {
    modal.style.display = 'none';
}

function editBio() {
    openModal('editBio');
}

function addExperience() {
    openModal('addExperience');
}

function addProject() {
    openModal('addProject');
}

function openModal(action, id = null) {
    currentAction = action;
    currentId = id;
    modal.style.display = 'block';
    
    let html = '';
    document.getElementById('modal-title').innerText = action.replace(/([A-Z])/g, ' $1').trim();

    if (action === 'editBio') {
        html = `
            <input type="text" id="m-title" value="${bioData.title || ''}" placeholder="Title" required>
            <input type="text" id="m-subtitle" value="${bioData.subtitle || ''}" placeholder="Subtitle">
            <textarea id="m-desc" placeholder="Description" required>${bioData.description || ''}</textarea>
        `;
    } else if (action === 'addExperience' || action === 'editExperience') {
        let exp = action === 'editExperience' ? experiences.find(e => e._id === id) : {};
        html = `
            <input type="text" id="m-title" value="${exp.title || ''}" placeholder="Title" required>
            <textarea id="m-desc" placeholder="Description" required>${exp.description || ''}</textarea>
        `;
    } else if (action === 'addProject' || action === 'editProject') {
        let proj = action === 'editProject' ? projects.find(e => e._id === id) : {};
        html = `
            <input type="text" id="m-title" value="${proj.title || ''}" placeholder="Title" required>
            <textarea id="m-desc" placeholder="Description" required>${proj.description || ''}</textarea>
            <input type="text" id="m-url" value="${proj.url || ''}" placeholder="GitHub URL" required>
            <input type="text" id="m-website" value="${proj.website || ''}" placeholder="Live Website URL">
            <input type="text" id="m-img" value="${proj.img_url || ''}" placeholder="Image URL">
        `;
    }
    
    modalFields.innerHTML = html;
}

document.getElementById('admin-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    let url = '';
    let method = 'POST';
    let payload = {};

    if (currentAction === 'editBio') {
        url = '/api/bio';
        method = 'PUT';
        payload = {
            title: document.getElementById('m-title').value,
            subtitle: document.getElementById('m-subtitle').value,
            description: document.getElementById('m-desc').value
        };
    } else if (currentAction === 'addExperience' || currentAction === 'editExperience') {
        url = currentAction === 'addExperience' ? '/api/experiences' : `/api/experiences/${currentId}`;
        method = currentAction === 'addExperience' ? 'POST' : 'PUT';
        payload = {
            title: document.getElementById('m-title').value,
            description: document.getElementById('m-desc').value
        };
    } else if (currentAction === 'addProject' || currentAction === 'editProject') {
        url = currentAction === 'addProject' ? '/api/projects' : `/api/projects/${currentId}`;
        method = currentAction === 'addProject' ? 'POST' : 'PUT';
        payload = {
            title: document.getElementById('m-title').value,
            description: document.getElementById('m-desc').value,
            url: document.getElementById('m-url').value,
            website: document.getElementById('m-website').value,
            img_url: document.getElementById('m-img').value
        };
    }

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if(res.ok) {
            closeModal();
            fetchData();
        } else {
            alert("Error saving data");
        }
    } catch(err) {
        console.error(err);
    }
});

async function deleteExperience(id) {
    if(confirm("Are you sure?")) {
        await fetch(`/api/experiences/${id}`, { method: 'DELETE' });
        fetchData();
    }
}

async function deleteProject(id) {
    if(confirm("Are you sure?")) {
        await fetch(`/api/projects/${id}`, { method: 'DELETE' });
        fetchData();
    }
}
