declare enum LeadStatus {
    NEW = "NEW",
    IN_PROGRESS = "IN_PROGRESS",
    CALCULATION = "CALCULATION",
    OFFER = "OFFER",
    ORDERED = "ORDERED",
    REJECTED = "REJECTED"
}
export declare class UpdateLeadDto {
    name?: string;
    phone?: string;
    email?: string | null;
    message?: string | null;
    status?: LeadStatus;
    rejectReason?: string | null;
    adminComment?: string;
}
export {};
