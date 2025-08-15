trigger TodoTrigger on SOBJECT (after insert, after update, after delete) {

    TodoTriggerHandler handler = new TodoTriggerHandler();

    handler.run();
}