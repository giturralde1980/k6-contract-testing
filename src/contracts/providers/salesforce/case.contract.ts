import { Contract } from '@contracts/core/types';

export const caseContract: Contract = {
  name: 'SF Case',
  schema: {
    Id:               { type: 'string', required: true, minLength: 15 },
    CaseNumber:       { type: 'string', required: true, minLength: 1 },
    Subject:          { type: 'string', required: false },
    Description:      { type: 'string', required: false },
    Status:           { type: 'string', required: true, enum: ['New', 'Working', 'Escalated', 'Closed'] },
    Priority:         { type: 'string', required: true, enum: ['Low', 'Medium', 'High'] },
    Origin:           { type: 'string', required: false },
    Type:             { type: 'string', required: false },
    Reason:           { type: 'string', required: false },
    IsClosed:         { type: 'boolean', required: true },
    IsEscalated:      { type: 'boolean', required: true },
    IsDeleted:        { type: 'boolean', required: true },
    AccountId:        { type: 'string', required: false },
    ContactId:        { type: 'string', required: false },
    OwnerId:          { type: 'string', required: true, minLength: 15 },
    CreatedById:      { type: 'string', required: true, minLength: 15 },
    CreatedDate:      { type: 'string', required: true },
    LastModifiedDate: { type: 'string', required: true },
    // Custom fields presentes en esta org
    Backup_Agent__c:      { type: 'string', required: false },
    EngineeringReqNumber__c: { type: 'string', required: false },
    PotentialLiability__c:   { type: 'string', required: false },
    Product__c:              { type: 'string', required: false },
    SLAViolation__c:         { type: 'string', required: false },
  },
};
