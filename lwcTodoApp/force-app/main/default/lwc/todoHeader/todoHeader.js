import { LightningElement,api,track } from 'lwc';
import getCurrentUserName from '@salesforce/apex/TodoController.getCurrentUserName';
import TO_DO_OBJECT from '@salesforce/schema/To_Do__c';
import TO_DO_NAME_FIELD from '@salesforce/schema/To_Do__c.Name';
import TO_DO_TYPE_FIELD from '@salesforce/schema/To_Do__c.Type__c';
import TO_DO_PRIORITY_FIELD from '@salesforce/schema/To_Do__c.Priority__c';
import TO_DO_DUE_DATE_FIELD from '@salesforce/schema/To_Do__c.Due_Date__c';
import TO_DO_DESCRIPTION_FIELD from '@salesforce/schema/To_Do__c.Description__c';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

const fields = [
  TO_DO_NAME_FIELD, TO_DO_TYPE_FIELD, TO_DO_PRIORITY_FIELD, TO_DO_DUE_DATE_FIELD, TO_DO_DESCRIPTION_FIELD
];

const fieldApiNames = fields.map((arr) => arr.fieldApiName);

export default class todoHeader extends LightningElement {
    title = 'My To-Do List';
    time;
    quote;
    userName;


    Name;Type; Priority; Due_Date; Description;

    objectApiName = TO_DO_OBJECT;

    @track name = '';
    @track type = '';
    @track priority = '';
    @track dueDate = '';
    @track description = '';

    @api flexipageRegionWidth

    connectedCallback(){
        this.updateTime();
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this.timer = setInterval (() => {
            this.updateTime();
        }, 1000)

        getCurrentUserName().then(result => {
            this.userName = result;
        }).catch((error) => {
            console.error('Error fetching user name', error);
        });
    
        //assign field api names
        [this.Name, this.Type, this.Priority, this.Due_Date, this.Description] = fieldApiNames;

    }

    get greeting() {
        return this.userName ? `Hello, ${this.userName}` : 'Hello';
    }

     updateTime() {
        const now = new Date();
      
         this.time = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true 
        });  
    }

    get largePageSize() {
    return this.flexipageRegionWidth === "SMALL"
      ? "12"
      : this.flexipageRegionWidth === "MEDIUM"
      ? "8"
      : "6";
    }

       handleSubmit(event) {
        console.log('🔍 handleSubmit fired'); // <-- Debug
        event.preventDefault();

        const field = event.detail.fields;
        const dueDate = new Date(event.detail.fields.Due_Date__c);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (dueDate <= today) {
            console.log('❌ Invalid date, stopping submit');
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Invalid Date',
                    message: 'Due Date must be after today.',
                    variant: 'error'
                })
            );
            return;
        }

       
        this.template.querySelector('lightning-record-edit-form').submit(field);
        
    }

    handleSuccess(event){
        const newRecord = event.detail;

        console.log(event.detail);

        const newRecordId = newRecord.id;

        console.log('onsuccess', newRecordId);

        const toastMessage = `${newRecord.fields.Name.value} To-do Task created successfully!`;
         
            this.dispatchEvent(
                new ShowToastEvent({
                title: "To-Do Task created",
                message: toastMessage,
                variant: "success",
                mode: "sticky"
                })
            );    
            
         this.template.querySelectorAll('lightning-input-field, lightning-input, lightning-combobox')
        .forEach(field => {
            if (field.value !== undefined) {
                field.value = null; // or '' for text
            }
        });    
    }
        

     handleError(event)
    {
        const errorMessages = event.detail.message || [];
        console.log('handleError', errorMessages);

         this.dispatchEvent(
            new ShowToastEvent({
                title: "Error Creating To-Do Task",
                message: errorMessages.join(', '), // Display multiple error messages if available
                variant: "error",
                mode: "sticky"
            })
        )
  
    }
}


   

  

        
   

    
