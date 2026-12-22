const form = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const xpInput = document.getElementById("xp");
const rows = document.getElementById("studentRows");
const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");
const details = document.getElementById("details");
const message = document.getElementById("message");
let editingId = null;

// Отправляем HTTP-запрос в Express и получаем JSON.
async function request(url, method, body) {
    const response = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Ошибка запроса");
    return data;
}

function showError(text) {
    message.textContent = text;
    message.hidden = false;
}

function clearError() {
    message.textContent = "";
    message.hidden = true;
}

// Создаём кнопку без HTML-строк, чтобы безопасно выводить данные.
function actionButton(text, callback, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", callback);
    return button;
}

function emptyTable(text) {
    rows.replaceChildren();
    const row = rows.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.textContent = text;
}

// GET /students
async function getStudents() {
    try {
        const students = await request("/students", "GET");
        rows.replaceChildren();
        clearError();

        if (students.length === 0) {
            emptyTable("Нет студентов");
            return;
        }

        students.forEach((student) => {
            const row = rows.insertRow();
            for (const value of [student.id, student.name, student.age ?? "—", student.xp]) {
                row.insertCell().textContent = value;
            }

            const actions = document.createElement("div");
            actions.className = "actions";
            actions.append(
                actionButton("Просмотр", () => getStudent(student.id)),
                actionButton("Изменить", () => editStudent(student)),
                actionButton("Удалить", () => confirmDelete(student, actions), "danger")
            );
            row.insertCell().append(actions);
        });
    } catch (error) {
        emptyTable("Не удалось загрузить данные");
        showError(error.message);
    }
}

// GET /students/:id
async function getStudent(id) {
    try {
        const student = await request("/students/" + id, "GET");
        document.getElementById("detailText").textContent =
            "ID: " + student.id + " | Имя: " + student.name + " | Возраст: " + (student.age ?? "—") + " | XP: " + student.xp;
        details.hidden = false;
    } catch (error) {
        showError(error.message);
    }
}

function editStudent(student) {
    editingId = student.id;
    nameInput.value = student.name;
    ageInput.value = student.age ?? "";
    xpInput.value = student.xp;
    document.getElementById("formTitle").textContent = "Изменить студента";
    saveButton.textContent = "Сохранить";
    cancelButton.hidden = false;
    nameInput.focus();
}

function resetForm() {
    editingId = null;
    form.reset();
    document.getElementById("formTitle").textContent = "Добавить студента";
    saveButton.textContent = "Добавить";
    cancelButton.hidden = true;
}

// POST /students + PUT /students/:id
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const student = {
        name: nameInput.value.trim(),
        age: ageInput.value === "" ? null : Number(ageInput.value),
        xp: Number(xpInput.value)
    };
    if (!student.name) return showError("Введите имя");

    saveButton.disabled = true;
    cancelButton.disabled = true;
    try {
        if (editingId === null) {
            await request("/students", "POST", student);
            clearError();
        } else {
            await request("/students/" + editingId, "PUT", student);
            clearError();
        }
        resetForm();
        await getStudents();
    } catch (error) {
        showError(error.message);
    } finally {
        saveButton.disabled = false;
        cancelButton.disabled = false;
    }
});

function confirmDelete(student, actions) {
    const original = [...actions.children];
    const yes = actionButton("Да, удалить", () => deleteStudent(student), "danger");
    const no = actionButton("Отмена", () => actions.replaceChildren(...original));
    actions.replaceChildren(yes, no);
}

// DELETE /students/:id
async function deleteStudent(student) {
    try {
        await request("/students/" + student.id, "DELETE");
        if (editingId === student.id) resetForm();
        clearError();
        details.hidden = true;
        await getStudents();
    } catch (error) {
        showError(error.message);
    }
}

cancelButton.addEventListener("click", resetForm);
document.getElementById("closeDetails").addEventListener("click", () => { details.hidden = true; });
getStudents();
