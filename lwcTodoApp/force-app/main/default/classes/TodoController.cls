public with sharing class TodoController {

    public class Filters {
        @AuraEnabled public String searchKey { get; set; }
        @AuraEnabled public String[] types { get; set; }
        @AuraEnabled public String[] priorities { get; set; }
        @AuraEnabled public String sortBy { get; set; }
    }

    @AuraEnabled(cacheable=true)
    public static String getCurrentUserName() {
        return UserInfo.getName();
    }

    @AuraEnabled(cacheable=true scope='global')
    public static TodoCardListData fetchAllTodos(Filters filters, Integer pageSize, Integer pageNumber) {

       

        Integer offsetVal = (pageNumber - 1) * pageSize;
        List<String> criteria = new List<String>();
        String sortBy = 'Due_Date__c ASC';
        String key = '';
        String whereClause = '';

        // Declare variables to pass into dynamic SOQL
        List<String> types = new List<String>();
        List<String> priorities = new List<String>();

        if (filters != null) {

            sortBy = filters.sortBy;
            
            if (!String.isBlank(filters.searchKey)) {
                key = '%' + filters.searchKey + '%';
                criteria.add('Name LIKE :key');
            }

            if (filters.types != null && !filters.types.isEmpty()) {
                types = filters.types;
                criteria.add('Type__c IN :types');
            }


            if (filters.priorities != null && !filters.priorities.isEmpty()) {
                priorities = filters.priorities;
                criteria.add('Priority__c IN :priorities');
            }
    
        }

        // WHERE clause
        if (!criteria.isEmpty()) {
            whereClause = 'WHERE ' + String.join(criteria, ' AND ');
        }

        // Count query
        Integer totalCount = (Integer) Database.countQuery(
            'SELECT COUNT() FROM To_Do__c ' + whereClause
        );

        // Main data query
        List<To_Do__c> todos = Database.query(
            'SELECT Id, Name, Type__c, Priority__c, Due_Date__c, Description__c, Completed__c, ' +
            'Owner.Name, CreatedBy.Name, LastModifiedBy.Name ' +
            'FROM To_Do__c ' + whereClause +
            ' ORDER BY ' + sortBy +
            ' LIMIT :pageSize OFFSET :offsetVal'
        );

        // Wrap in result object
        TodoCardListData result = new TodoCardListData();
        result.pageSize = pageSize;
        result.pageNumber = pageNumber;
        result.totalItemCount = totalCount;
        result.records = todos;

        return result;
    }
}
