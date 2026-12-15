declare enum LeadStatus {
    NEW = "NEW",
    IN_PROGRESS = "IN_PROGRESS",
    DONE = "DONE",
    CANCELED = "CANCELED"
}
export declare class UpdateLeadDto {
    name?: string;
    phone?: string;
    email?: string | null;
    message?: string | null;
    status?: LeadStatus;
    adminComment?: string;
}
export {};
