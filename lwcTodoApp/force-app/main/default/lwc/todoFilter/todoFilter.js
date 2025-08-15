import { LightningElement,wire,track } from 'lwc';
import { getPicklistValues } from 'lightning/uiObjectInfoApi';

import {  MessageContext, publish } from 'lightning/messageService';
import TODOS_FILTERED_MESSAGE from '@salesforce/messageChannel/TodosFiltered__c';

import TODO_PRIORITY_FIELD from '@salesforce/schema/To_Do__c.Priority__c';
import TODO_TYPE_FIELD from '@salesforce/schema/To_Do__c.Type__c';

const DELAY = 350;

export default class TodoFilter extends LightningElement {

     @track searchKey = '';
     @track selectedSort = 'Due_Date__c DESC';
     @track selectedPriorities = [];
     @track selectedTypes = [];

     get sortByOptions(){
        return [
            { label: 'Due Date (Later First)', value: 'Due_Date__c DESC' },
            { label: 'Due Date (Early First)', value: 'Due_Date__c ASC' },
            { label: 'To-Do Title (A to Z)', value: 'Name ASC' },
            { label: 'To-Do Title (Z to A)', value: 'Name DESC' },
        ];
     }

    @wire(MessageContext)
    messageContext;

    @wire(getPicklistValues, {
        recordTypeId: '012000000000000AAA',
        fieldApiName: TODO_PRIORITY_FIELD
    })
    priorities

    @wire(getPicklistValues, {
        recordTypeId: '012000000000000AAA',
        fieldApiName: TODO_TYPE_FIELD
    })
    types

    filters = {
        searchKey: '',
        sortBy: 'Due_Date__c ASC',    
    };

    handleSearchKeyChange(event) {
        this.searchKey = event.target.value;
        this.delayedFireFilterChangeEvent();
    }

    handleSortChange(event) {
    this.selectedSort = event.detail.value;

    this.publishFilters(); 
    } 


    
    handleChange(event) {      
            const fieldName = event.target.name;
            const value = event.detail.value;

   

            if (fieldName === 'priorities') {
                this.selectedPriorities = value;
            } else if (fieldName === 'types') {
                this.selectedTypes = value;
            }
            this.publishFilters();           
    }

    publishFilters() {
        const message = {
        filters: {
            searchKey: this.searchKey,
            sortBy: this.selectedSort,
            types: this.selectedTypes,
            priorities: this.selectedPriorities
        }
        };
        publish(this.messageContext, TODOS_FILTERED_MESSAGE, message);
    }
    
    
    delayedFireFilterChangeEvent(){
        
       window.clearTimeout(this.delayTimeout);
       
       // eslint-disable-next-line @lwc/lwc/no-async-operation
       this.delayTimeout = setTimeout(() => {
          this.publishFilters();
       }, DELAY);
    }

}