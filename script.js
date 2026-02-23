const taskList = document.getElementById("task");
const taskInput = document.getElementById("input-task");
const time = document.getElementById("time");
const date = document.getElementById("date");
const addBtn = document.getElementById("btn");
const statusFilter = document.getElementById("status");
const themeToggle = document.getElementById("theme-toggle");

loadLocalStorage();

addBtn.addEventListener("click", () => {
  const todo = taskInput.value;
  const timeValue = time.value;
  const dateValue = date.value;

  if (todo) {
    taskInput.value = "";

    taskList.innerHTML += `
      <div class="todo" draggable="true">
        <div class="row">
          <div class="checkbox">
            <input type="checkbox" class="check">
            <span class="text">${todo}</span>
          </div>
          <div class="action-btn">
            <i class="fas fa-edit"></i>
            <i class="fas fa-trash"></i>
          </div>
        </div>
        <div class="duration">
          <p>${timeValue}</p>
          <p>${dateValue}</p>
        </div>
      </div>
    `;

    saveToLocalStorage();
  } else {
    alert("Please enter a task");
  }
});

/* CHECKBOX COMPLETE */

taskList.addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    const text = e.target.nextElementSibling;
    text.classList.toggle("strike");
    text.classList.toggle("opac");
    saveToLocalStorage();
  }
});

/* DELETE */

taskList.addEventListener("click", (e) => {
  if (e.target.classList.contains("fa-trash")) {
    e.target.closest(".todo").remove();
    saveToLocalStorage();
  }
});

/* EDIT */

taskList.addEventListener("click", (e) => {
  if (e.target.classList.contains("fa-edit")) {
    const todoEdit = e.target.closest(".todo");
    const spanText = todoEdit.querySelector(".text");
    const timePara = todoEdit.querySelector(".duration p:first-child");
    const datePara = todoEdit.querySelector(".duration p:last-child");
    const checkboxStatus = todoEdit.querySelector(".check");

    if (!checkboxStatus.checked) {
      taskInput.value = spanText.textContent;
      time.value = timePara.textContent;
      date.value = datePara.textContent;

      todoEdit.remove();
      addBtn.textContent = "Update";
      taskInput.focus();
      saveToLocalStorage();
    } else {
      alert("Uncheck to edit");
    }
  }
});

/* SAVE TO LOCAL STORAGE */

function saveToLocalStorage() {
  const allTodos = [];

  document.querySelectorAll(".todo").forEach((todo) => {
    allTodos.push({
      task: todo.querySelector(".text").textContent,
      time: todo.querySelector(".duration p:first-child").textContent,
      date: todo.querySelector(".duration p:last-child").textContent,
      completed: todo.querySelector(".check").checked,
    });
  });

  localStorage.setItem("todos", JSON.stringify(allTodos));
}

/* LOAD FROM LOCAL STORAGE */

function loadLocalStorage() {
  const savedTodo = JSON.parse(localStorage.getItem("todos")) || [];

  savedTodo.forEach((todo) => {
    taskList.innerHTML += `
      <div class="todo" draggable="true">
        <div class="row">
          <div class="checkbox">
            <input type="checkbox" class="check" ${
              todo.completed ? "checked" : ""
            }>
            <span class="text ${todo.completed ? "strike opac" : ""}">
              ${todo.task}
            </span>
          </div>
          <div class="action-btn">
            <i class="fas fa-edit"></i>
            <i class="fas fa-trash"></i>
          </div>
        </div>
        <div class="duration">
          <p>${todo.time}</p>
          <p>${todo.date}</p>
        </div>
      </div>
    `;
  });
}

/*STATUS FILTER  */

statusFilter.addEventListener("change", () => {
  const filter = statusFilter.value;
  const todos = document.querySelectorAll(".todo");

  todos.forEach((todo) => {
    const isCompleted = todo.querySelector(".check").checked;

    if (filter === "all") {
      todo.style.display = "flex";
    } else if (filter === "completed" && isCompleted) {
      todo.style.display = "flex";
    } else if (filter === "active" && !isCompleted) {
      todo.style.display = "flex";
    } else {
      todo.style.display = "none";
    }
  });
});

/* DRAG & DROP */

let draggedItem = null;

taskList.addEventListener("dragstart", (e) => {
  if (e.target.classList.contains("todo")) {
    draggedItem = e.target;
    setTimeout(() => {
      e.target.style.display = "none";
    }, 0);
  }
});

taskList.addEventListener("dragend", (e) => {
  if (e.target.classList.contains("todo")) {
    e.target.style.display = "flex";
    draggedItem = null;
    saveToLocalStorage();
  }
});

taskList.addEventListener("dragover", (e) => {
  e.preventDefault();
  const afterElement = getDragAfterElement(taskList, e.clientY);

  if (afterElement == null) {
    taskList.appendChild(draggedItem);
  } else {
    taskList.insertBefore(draggedItem, afterElement);
  }
});

function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".todo:not([style*='display: none'])"),
  ];

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

/* DARK MODE */

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.classList.remove("fa-moon");
  themeToggle.classList.add("fa-sun");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    themeToggle.classList.remove("fa-moon");
    themeToggle.classList.add("fa-sun");
  } else {
    localStorage.setItem("theme", "light");
    themeToggle.classList.remove("fa-sun");
    themeToggle.classList.add("fa-moon");
  }
});
