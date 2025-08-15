import { LightningElement, wire } from 'lwc';
import getTasks from '@salesforce/apex/TodoController.getTasks';
import { refreshApex } from '@salesforce/apex';
import insertTask from '@salesforce/apex/TodoController.insertTask';
import deleteTask from '@salesforce/apex/TodoController.deleteTask';

export default class TodoApp extends LightningElement {
    todoTasks = [];

    newTask = '';

    Subject ;

    todoTasksResponse;

    processing = true;

    updateNewTask(event) {
        this.newTask = event.target.value;
    }

    addTaskToList(){
       
        if(this.newTask===''){
            return ;
        }

        this.processing = true;

        insertTask({
            subject: this.newTask
        })
        .then((result) => {
            console.log(result)
            this.todoTasks.push({
                id: this.todoTasks[this.todoTasks.length - 1] ? this.todoTasks[this.todoTasks.length - 1].id + 1 : 0,
                name: this.newTask,
                recordId:result.id})
            this.newTask = '';
            console.log(JSON.stringify(this.todoTasks));
        })
        .catch(error => console.log(error))
         .finally(() => {
            this.processing = false;
        })
       
    }

    deleteTodoTask(event){
        let idToDelete = event.target.name;
        let todoTasks = this.todoTasks;
        let todoTaskIndex;
        let recordIdToDelete;

       
        this.processing = true;

       for(let i=0; i<todoTasks.length; i++) {
            if(idToDelete === todoTasks[i].id) {
                todoTaskIndex = i;
            }
        }

        recordIdToDelete = todoTasks[todoTaskIndex].recordId;
            
        deleteTask({ recordId: recordIdToDelete })
        .then(result => {
            
            if(result) {
                todoTasks.splice(todoTaskIndex, 1);
                this.todoTasks = [...todoTasks]; 
                
            } else {
                console.log('Unable to delete task');
            }
            console.log(JSON.stringify(this.todoTasks));
        })
        .catch(error => console.log(error))    
        .finally(() => {
            this.processing = false;
        })
    }


    @wire(getTasks)
    getTodoTasks(response) {
        this.todoTasksResponse = response;
        let data = response.data;
        let error = response.error;


        if (data || error){
            this.processing = false;
        }
         if(data) {
            console.log('data');
            console.log(data);
            this.todoTasks = [];
            data.forEach(task => {
                this.todoTasks.push({
                    id: this.todoTasks.length + 1,
                    name: task.Subject,
                    recordId: task.Id
                });
            });
        } else if(error) {
            console.log('error');
            console.log(error);
       }
    }

    refreshToDoList(){
        this.processing = true;
        refreshApex(this.todoTasksResponse)
        // eslint-disable-next-line no-return-assign
        .finally(() => this.processing = false);
    }
   
    
}