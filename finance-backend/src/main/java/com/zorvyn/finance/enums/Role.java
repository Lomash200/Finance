package com.zorvyn.finance.enums;

public enum Role {
    VIEWER,   // Can only view dashboard and transactions
    ANALYST,  // Can view records and access insights/trends
    ADMIN     // Full access: create, update, delete records and users
}
