-- ClinicSlot schema (3NF). Source of truth for DB structure.

CREATE TABLE specialty (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_specialty_name UNIQUE (name)
);

CREATE TABLE cabinet (
    id              BIGSERIAL PRIMARY KEY,
    number          VARCHAR(32) NOT NULL,
    floor           INTEGER,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cabinet_number UNIQUE (number)
);

CREATE TABLE service (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(160) NOT NULL,
    specialty_id        BIGINT NOT NULL REFERENCES specialty (id),
    duration_minutes    INTEGER NOT NULL,
    active              BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_service_duration CHECK (duration_minutes > 0),
    CONSTRAINT uq_service_name_specialty UNIQUE (name, specialty_id)
);

CREATE TABLE cancellation_reason (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(160) NOT NULL,
    initiator       VARCHAR(16) NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_cancellation_initiator CHECK (initiator IN ('PATIENT', 'CLINIC')),
    CONSTRAINT uq_cancellation_reason_name UNIQUE (name)
);

CREATE TABLE patient (
    id              BIGSERIAL PRIMARY KEY,
    last_name       VARCHAR(80) NOT NULL,
    first_name      VARCHAR(80) NOT NULL,
    middle_name     VARCHAR(80),
    birth_date      DATE,
    phone           VARCHAR(32),
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_patient_name ON patient (last_name, first_name);
CREATE INDEX idx_patient_phone ON patient (phone);

CREATE TABLE doctor (
    id              BIGSERIAL PRIMARY KEY,
    last_name       VARCHAR(80) NOT NULL,
    first_name      VARCHAR(80) NOT NULL,
    middle_name     VARCHAR(80),
    specialty_id    BIGINT NOT NULL REFERENCES specialty (id),
    cabinet_id      BIGINT REFERENCES cabinet (id),
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doctor_specialty ON doctor (specialty_id);

CREATE TABLE app_user (
    id              BIGSERIAL PRIMARY KEY,
    username        VARCHAR(64) NOT NULL,
    password_hash   VARCHAR(100) NOT NULL,
    role            VARCHAR(16) NOT NULL,
    enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    doctor_id       BIGINT UNIQUE REFERENCES doctor (id),
    patient_id      BIGINT UNIQUE REFERENCES patient (id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_app_user_username UNIQUE (username),
    CONSTRAINT ck_app_user_role CHECK (role IN ('ADMIN', 'REGISTRAR', 'DOCTOR', 'PATIENT'))
);

CREATE TABLE doctor_schedule_rule (
    id              BIGSERIAL PRIMARY KEY,
    doctor_id       BIGINT NOT NULL REFERENCES doctor (id),
    weekday         SMALLINT NOT NULL,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    slot_minutes    INTEGER NOT NULL,
    valid_from      DATE NOT NULL,
    valid_to        DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_rule_weekday CHECK (weekday BETWEEN 1 AND 7),
    CONSTRAINT ck_rule_slot CHECK (slot_minutes > 0),
    CONSTRAINT ck_rule_time CHECK (end_time > start_time)
);

CREATE INDEX idx_schedule_rule_doctor ON doctor_schedule_rule (doctor_id, valid_from);

CREATE TABLE schedule_exception (
    id              BIGSERIAL PRIMARY KEY,
    doctor_id       BIGINT NOT NULL REFERENCES doctor (id),
    exception_date  DATE NOT NULL,
    type            VARCHAR(16) NOT NULL,
    start_time      TIME,
    end_time        TIME,
    reason          VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_exception_type CHECK (type IN ('DAY_OFF', 'CUSTOM_HOURS')),
    CONSTRAINT uq_schedule_exception UNIQUE (doctor_id, exception_date)
);

CREATE TABLE slot (
    id              BIGSERIAL PRIMARY KEY,
    doctor_id       BIGINT NOT NULL REFERENCES doctor (id),
    start_at        TIMESTAMPTZ NOT NULL,
    end_at          TIMESTAMPTZ NOT NULL,
    status          VARCHAR(16) NOT NULL DEFAULT 'FREE',
    version         BIGINT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_slot_doctor_start UNIQUE (doctor_id, start_at),
    CONSTRAINT ck_slot_status CHECK (status IN ('FREE', 'BOOKED', 'BLOCKED')),
    CONSTRAINT ck_slot_time CHECK (end_at > start_at)
);

CREATE INDEX idx_slot_doctor_start ON slot (doctor_id, start_at);
CREATE INDEX idx_slot_status_start ON slot (status, start_at);

CREATE TABLE appointment (
    id                      BIGSERIAL PRIMARY KEY,
    patient_id              BIGINT NOT NULL REFERENCES patient (id),
    doctor_id               BIGINT NOT NULL REFERENCES doctor (id),
    slot_id                 BIGINT NOT NULL REFERENCES slot (id),
    service_id              BIGINT NOT NULL REFERENCES service (id),
    status                  VARCHAR(16) NOT NULL,
    reason                  VARCHAR(500),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by              BIGINT REFERENCES app_user (id),
    created_channel         VARCHAR(16) NOT NULL,
    checked_in_at           TIMESTAMPTZ,
    started_at              TIMESTAMPTZ,
    finished_at             TIMESTAMPTZ,
    cancelled_at            TIMESTAMPTZ,
    cancellation_reason_id  BIGINT REFERENCES cancellation_reason (id),
    cancelled_by            BIGINT REFERENCES app_user (id),
    rescheduled_from_id     BIGINT REFERENCES appointment (id),
    archived                BOOLEAN NOT NULL DEFAULT FALSE,
    version                 BIGINT NOT NULL DEFAULT 0,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_appointment_status CHECK (status IN (
        'BOOKED', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'
    )),
    CONSTRAINT ck_appointment_channel CHECK (created_channel IN ('ONLINE', 'REGISTRY'))
);

-- At most one active appointment per slot
CREATE UNIQUE INDEX uq_appointment_active_slot
    ON appointment (slot_id)
    WHERE status IN ('BOOKED', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS');

CREATE INDEX idx_appointment_patient ON appointment (patient_id);
CREATE INDEX idx_appointment_doctor ON appointment (doctor_id);
CREATE INDEX idx_appointment_service ON appointment (service_id);
CREATE INDEX idx_appointment_status ON appointment (status);
CREATE INDEX idx_appointment_rescheduled_from ON appointment (rescheduled_from_id);

CREATE TABLE appointment_status_history (
    id              BIGSERIAL PRIMARY KEY,
    appointment_id  BIGINT NOT NULL REFERENCES appointment (id),
    from_status     VARCHAR(16),
    to_status       VARCHAR(16) NOT NULL,
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    changed_by      BIGINT REFERENCES app_user (id),
    comment         VARCHAR(500)
);

CREATE INDEX idx_status_history_appointment ON appointment_status_history (appointment_id);

CREATE TABLE clinic_setting (
    setting_key     VARCHAR(64) PRIMARY KEY,
    setting_value   VARCHAR(255) NOT NULL
);
