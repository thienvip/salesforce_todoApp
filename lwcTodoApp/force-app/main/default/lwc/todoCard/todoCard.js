import { api, LightningElement, track} from 'lwc';
import { updateRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';


export default class TodoCard extends NavigationMixin(LightningElement) {

    toDoRecord;
    recordId;
    cardTitle;
    dueDate = this.formatDueDate(new Date());
    description;
    priorityBadgeLabel;
    typeBadgeLabel;
    @track completedState = false;
    priorityBadgeColor;
    iconName;
      

    @api
    get todo() {
        return this.toDoRecord;
    }

    set todo(value) {
        this.toDoRecord = value;
        this.recordId = value.Id;
        this.cardTitle = value.Name;
        this.dueDate = value.Due_Date__c;
         this.description = value.Description__c;
        this.priorityBadgeLabel = value.Priority__c;
        this.typeBadgeLabel = value.Type__c;
        this.completedState = value.Completed__c;    
        this.priorityBadgeColor = this.getPriorityBadgeColor(value.Priority__c);
        this.iconName = this.getIconName(value.Type__c);
    }
   

    handleCardClick() {
      
        if (this.todo && this.todo.Id) {
            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: {
                    recordId: this.todo.Id,
                    objectApiName: 'To_Do__c',
                    actionName: 'view'
                }
            });
        }
    }

    formatDueDate(dueDate)  {
         const options = { day: 'numeric', month: 'short', hour: 'numeric', minute: 'numeric', hour12: true };
        return new Intl.DateTimeFormat('en-US', options).format(new Date(dueDate));
    }
    

    getIconName(value){
        const type = value;
        switch(type) {
            case "Personal":
                return "utility:socialshare";
            case "Work":
                return "utility:company";
            case "Academic":
                return "utility:knowledge_base";
            case "Health":
                return "utility:center_align";
            case "Social":
                return "utility:groups";
            case "Household":
                return "utility:home";
            case "Hobbies":
                return "utility:brush";
            case "Self-Improvement":
                return "utility:trending";
            case "Other":
                return "utility:task";
            
                default:
                    console.warn('Unexpected or undifined todo type', type)
                    return "utility:task"
        }
    }
    
    getPriorityBadgeColor(value){
        let colorBackground;
        let color;
        const priority = value;
        if(priority === "High"){
            colorBackground = 'rgb(255, 200, 200)';
            color = 'red'
        } else if(priority === "Medium"){
            colorBackground = 'rgb(255, 255, 181)';
            color = 'rgb(140, 140, 0)';
        } else if(priority === "Low"){
            colorBackground = 'rgb(181, 255, 181)';
            color = 'green';
        }
        return `--slds-c-badge-color-background: ${colorBackground}; --slds-c-badge-text-color: ${color};`
    }
     

  

    async handleCompletion(event){

        event.stopPropagation();
        let completed;
         
        try{
          
            completed = this.completedState;
            const recordInput = { fields: { Id: this.recordId, Completed__c: !completed } };

            await updateRecord(recordInput)
            
            this.completedState = !completed;
          
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: `To-Do ${completed ? 'unmarked' : 'marked'} as completed.`,
                    variant: 'success',
                })
            );
        } catch(error) {
            console.error('Error updating record: ', error.body.message);
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: 'An error occurred while updating the record.',
                    variant: 'error',
                })
            );
        }
        
        
    }

    // async handleDeletion(event){
    //     event.stopPropagation();
        
    // }
    
  handleDeleteClick(event) {
    event.stopPropagation(); // Prevent card click
    this.dispatchEvent(new CustomEvent('opendeletemodal', {
        detail: { recordId: this.todo?.Id },
        bubbles: true,
        composed: true
    }));
   }
    
}