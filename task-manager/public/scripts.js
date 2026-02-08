document.addEventListener("DOMContentLoaded", () => {
  
    function $(elementId) {
      return document.getElementById(elementId);
    }
  
    const taskList = $("taskList")
    const addTaskButton = $("addTaskButton")
    const search_panel_submit = $("search-panel-submit")
  
    class Task {
      constructor(name, description, priority, assignedTo, assignedDate, deadlineDate) {
          this.name = name;
          this.description = description;
          this.priority = priority;
          this.assignedTo = assignedTo
          this.assignedDate = assignedDate;
          this.deadlineDate = deadlineDate
      }
    }
  
    //Tasks Array
    let tasks = [];
    let filterTask = [];
    let searchQuery = "";
    let editingTaskIndex = null; // to get index of edit task
    
    //Add or update Task into Tasks Array
    function addTask() {
      const name = $("taskName").value;
      const description = $("description").value;
      const assignedTo = $("assignedTo").value;
      const priority = $("priority").value;
      const assignedDate = $("assignedDate").value;
      const deadlineDate = $("deadlineDate").value;
  
      if (name && description && assignedTo && priority && assignedDate && deadlineDate) {
        if(editingTaskIndex === null){
          const task = new Task(name, description, priority, assignedTo, assignedDate, deadlineDate);
          tasks.push(task);
        }else{
          // update existing task
          tasks[editingTaskIndex] = new Task(name, description, priority, assignedTo, assignedDate, deadlineDate);
          editingTaskIndex = null;
          addTaskButton.textContent = "Add Task"; 
        }
  
        saveTasks();
        displayTasks(tasks);
        $("taskForm").reset();
      }
    };  
      //populate the form for edit
      function populateFormForEdit(index) {
        let task;
        if (searchQuery) {
          task = filterTask[index];
          editingTaskIndex = tasks.findIndex(t =>
            t.name === task.name &&
            t.description === task.description &&
            t.priority === task.priority &&
            t.assignedTo === task.assignedTo &&
            t.assignedDate === task.assignedDate &&
            t.deadlineDate === task.deadlineDate
          );
        } else {
          task = tasks[index];
          editingTaskIndex = index;
        }
        $("taskName").value = task.name;
        $("description").value = task.description;
        $("assignedTo").value = task.assignedTo;
        $("priority").value = task.priority;
        $("assignedDate").value = task.assignedDate;
        $("deadlineDate").value = task.deadlineDate;
        addTaskButton.textContent = "Update Task"; 
      }
      
    //Search Task from Tasks Array
    const searchRecord = () => {
      searchQuery = $("search-panel-text").value.toLowerCase();
      console.log("Search Query: ", searchQuery);
      if (searchQuery.trim() !== "") {
        filterTask = tasks.filter(task => 
          task.name.toLowerCase().includes(searchQuery) || 
          task.description.toLowerCase().includes(searchQuery) ||
          task.assignedTo.toLowerCase().includes(searchQuery) ||
          task.assignedDate.toLowerCase().includes(searchQuery) ||
          task.deadlineDate.toLowerCase().includes(searchQuery) ||
          task.priority.toLowerCase().includes(searchQuery)
        );
        console.log("Search count: ", filterTask.length);
        displayTasks(filterTask);
      }else {
        displayTasks(tasks);
      }  
    };
  
    //Get tasks from localStorage
    function getTasksFromLocalStorage() {
      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        tasks = JSON.parse(savedTasks)
                  .map(taskData => new Task(
                    taskData.name, 
                    taskData.description, 
                    taskData.priority, 
                    taskData.assignedTo, 
                    taskData.assignedDate, 
                    taskData.deadlineDate));
      }
    }
  
    //Display Task 
    const displayTasks = (displayTask = tasks) => {
      taskList.innerHTML = `<h1>Task List</h1>`;
      if (displayTask.length > 0) {
        displayTask.forEach((task, index) => {
              const taskElement = document.createElement("div");
              taskElement.className = `taskCard ${task.priority.toLowerCase()}`;
              taskElement.innerHTML = `
                    <p><b>Task Name:</b> ${task.name}</p>
                    <p><b>Description:</b> ${task.description}</p>
                    <p><b>Assigned To:</b> ${task.assignedTo}</p>
                    <p><b>Assigned Date:</b> ${task.assignedDate}</p>
                    <p><b>Deadline:</b> ${task.deadlineDate}</p>
                    <span class="priority ${task.priority.toLowerCase()}">${task.priority}</span>
                    <button class="edit" type="button" data-index="${index}">Edit</button>
                    <button class="delete" type="submit" data-index="${index}">Delete</button>
                `;
              taskList.appendChild(taskElement);
            });
      }else {
          const emptyElement = document.createElement("p");
          emptyElement.textContent = "No record found!";
          taskList.appendChild(emptyElement);
      } 
    }; 
  
    //Save Tasks into LocalStorage
    function saveTasks() {
      localStorage.setItem("tasks", JSON.stringify(tasks));
    }
  
    //Delete task with specific index
    function deleteTaskAtIndex(index) {
      if (searchQuery) {
        if (filterTask.length > index) {
          const deleteTask = filterTask.splice(index, 1)[0];
          for (let i = 0; i< tasks.length; i++) {
            if (
              deleteTask.name === tasks[i].name &&
              deleteTask.description === tasks[i].description &&
              deleteTask.priority === tasks[i].priority &&
              deleteTask.assignedDate === tasks[i].assignedDate &&
              deleteTask.assignedTo === tasks[i].assignedTo &&
              deleteTask.deadlineDate === tasks[i].deadlineDate
            ) {
              tasks.splice(i, 1);
              break;
             }
          }
          saveTasks();
          searchRecord();
        }
      }else {
        if (tasks.length > index) {
          tasks.splice(index, 1)
        }
        saveTasks();
        displayTasks(tasks);
      }   
    }
  
    //Event listener
    addTaskButton.addEventListener("click", addTask);
    search_panel_submit.addEventListener("click", searchRecord);
    taskList.addEventListener("click", (event) => {
      if (event.target.classList.contains("delete")) {
          const taskIndex = event.target.dataset.index;
          console.log("Delete Index: ", taskIndex);
          deleteTaskAtIndex(taskIndex);
      }else if (event.target.classList.contains("edit")) {
        const taskIndex = event.target.dataset.index;
        populateFormForEdit(taskIndex);
      }
    });
  
    //Call getTasksFromLocalStorage function to load Tasks in Array
    getTasksFromLocalStorage();
  
    //Call displayTasks function to display tasks very first time load app on browser
    displayTasks(tasks);
  
  });
    
