# Comic-Con Parking System ER Diagram

```mermaid
erDiagram
    VEHICLE {
        int vehicle_id PK
        string license_plate
        string make
        string model
        string color
        int vehicle_type_id FK
        string owner_name
        string contact_number
        bool is_ev
    }

    VEHICLE_TYPE {
        int vehicle_type_id PK
        string type_name
        string description
    }

    ACCESS_CATEGORY {
        int access_category_id PK
        string category_name
        string description
    }

    VEHICLE_ACCESS_CATEGORY {
        int vehicle_id FK
        int access_category_id FK
    }

    PARKING_ZONE {
        int parking_zone_id PK
        string name
        int level
        string description
    }

    PARKING_SPOT_CATEGORY {
        int parking_spot_category_id PK
        string category_name
        string description
    }

    PARKING_SPOT {
        int spot_id PK
        string spot_code
        int parking_zone_id FK
        bool is_reserved
        bool is_ev_enabled
        string current_status
        bool is_active
    }

    PARKING_SPOT_CATEGORY_ASSIGNMENT {
        int spot_id FK
        int parking_spot_category_id FK
    }

    RATE_PLAN {
        int rate_plan_id PK
        int vehicle_type_id FK
        int parking_spot_category_id FK
        decimal base_hourly_rate
        decimal daily_rate
        string description
    }

    PARKING_SESSION {
        int session_id PK
        int vehicle_id FK
        int spot_id FK
        int access_category_id FK
        int rate_plan_id FK
        int ticket_id FK
        datetime entry_time
        datetime exit_time
        decimal parking_fee
        string status
        bool is_active
        datetime created_at
    }

    TICKET {
        int ticket_id PK
        string ticket_number
        int session_id FK
        datetime issued_at
        datetime valid_from
        datetime valid_until
        string issued_by
    }

    PAYMENT {
        int payment_id PK
        int session_id FK
        decimal amount
        string payment_method
        string payment_status
        datetime paid_at
        string transaction_reference
        string receipt_number
    }

    VEHICLE ||--o{ PARKING_SESSION : "can have"
    VEHICLE_TYPE ||--o{ VEHICLE : "defines"
    ACCESS_CATEGORY ||--o{ PARKING_SESSION : "applies to"
    ACCESS_CATEGORY ||--o{ VEHICLE_ACCESS_CATEGORY : "classifies"
    VEHICLE ||--o{ VEHICLE_ACCESS_CATEGORY : "can belong to"
    PARKING_ZONE ||--o{ PARKING_SPOT : "contains"
    PARKING_SPOT_CATEGORY ||--o{ PARKING_SPOT_CATEGORY_ASSIGNMENT : "categorizes"
    PARKING_SPOT ||--o{ PARKING_SPOT_CATEGORY_ASSIGNMENT : "assigned to"
    PARKING_SPOT ||--o{ PARKING_SESSION : "used in"
    RATE_PLAN ||--o{ PARKING_SESSION : "applies to"
    PARKING_SPOT_CATEGORY ||--o{ RATE_PLAN : "prices"
    TICKET ||--|| PARKING_SESSION : "issued for"
    PARKING_SESSION ||--o{ PAYMENT : "billed by"
```

## Design Notes

- `VEHICLE` tracks each physical vehicle and allows multiple visits via `PARKING_SESSION`.
- `VEHICLE_TYPE` separates bikes, cars, SUVs, cabs, and EVs.
- `ACCESS_CATEGORY` supports special categories such as exhibitors, VIPs, staff, cosplayers, and EV charging.
- `PARKING_SPOT` is linked to `PARKING_ZONE` and can be reserved or EV-enabled.
- `PARKING_SPOT_CATEGORY_ASSIGNMENT` allows a spot to belong to multiple reserved categories.
- `PARKING_SESSION` captures entry/exit timestamps, assigned spot, session-level category, and fee information.
- `TICKET` is its own entity connected to parking sessions.
- `PAYMENT` stores payment records for each parking session.
- `RATE_PLAN` models charge calculation per vehicle type and spot category.
