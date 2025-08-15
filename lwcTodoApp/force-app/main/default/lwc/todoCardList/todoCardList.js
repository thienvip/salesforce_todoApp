import { LightningElement,wire,api } from 'lwc';
import fetchAllTodos from '@salesforce/apex/TodoController.fetchAllTodos';
import FORM_FACTOR from '@salesforce/client/formFactor';
import { subscribe, MessageContext } from 'lightning/messageService';
import TODOS_FILTERED_MESSAGE from '@salesforce/messageChannel/TodosFiltered__c';
import { deleteRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';


export default class TodoCardList extends LightningElement {
    
    @api flexipageRegionWidth;
    todos = [];
    error;
    pageSize = this.getPageSize();
    pageNumber = 1;
    totalItemCount = 0;
    showDeleteModal = false;
    todoIdToDelete;
    

    filters = {
        searchKey: '',
        sortBy: 'Due_Date__c DESC',
        types: [],
        priorities: []
    };

    @wire(MessageContext) messageContext;
    todoFilterSubscription


    connectedCallback(){
       this.subscribeToMessageChannel();
       this.loadTodos();

        console.log('Current FORM_FACTOR:', FORM_FACTOR);
    }

    subscribeToMessageChannel(){
        subscribe(this.messageContext, TODOS_FILTERED_MESSAGE, (message) => {
            this.filters = message.filters;
            this.pageNumber = 1; // reset pagination
            this.loadTodos();
        });
    }

    loadTodos(){
        fetchAllTodos({
            filters: this.filters,
            pageSize: this.pageSize,
            pageNumber: this.pageNumber
        })
        .then((result) => {
            this.todos = result.records;
            this.totalItemCount = result.totalItemCount;
        })
        .catch((error) => {
            this.error = error;
        });
    }

    get hasTodos() {
        return this.todos && this.todos.length > 0;
    }
   
    handleFilterChange(message){
        console.log("handleFilterChange() on todoCardFilter called with filter data as:", message);
        this.filters = {...message.filters};
        this.pageNumber = 1;
    }
    

    handlePreviousPage(){
        this.pageNumber = this.pageNumber  - 1;
        this.loadTodos();
    }

    handleNextPage(){
        this.pageNumber = this.pageNumber + 1;
        this.loadTodos();
    }

     @api
    get gridClass() {
    if (FORM_FACTOR === "Small") {
        return "slds-col slds-size_1-of-1 slds-var-p-around_small";
    }
    if (FORM_FACTOR === "Medium") {
        return "slds-col slds-size_1-of-2 slds-var-p-around_small";
    }
    return "slds-col slds-size_1-of-3 slds-var-p-around_small";
    }


    @api
    getPageSize(){
        return FORM_FACTOR === "Large"
        ? 9
        :FORM_FACTOR === "Medium"
        ? 6
        : 3;
    }

    openDeleteModal(event) {
    this.todoIdToDelete = event.detail.recordId;
    
    this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    async handleConfirmDeletion(){

        let deleteRecordId;

        try{
            deleteRecordId = this.todoIdToDelete;

            await  deleteRecord(deleteRecordId);

            this.todos = this.todos.filter(
            todo => todo.Id !== this.todoIdToDelete
            );

                 this.totalItemCount = this.totalItemCount - 1;

        // If the current page becomes empty, go to the previous page
        if (this.todos.length === 0 && this.pageNumber > 1) {
            this.pageNumber = this.pageNumber - 1;
            await this.loadTodos();
        }


            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'To-Do deleted successfully',
                    variant: 'success'
                })
            );
          
            this.closeDeleteModal();
           

        }catch(error){
            this.dispatchEvent(
            new ShowToastEvent({
                title: 'Error deleting record',
                message: error.body?.message || error.message,
                variant: 'error'
            })
        );
        }
    }

   
}