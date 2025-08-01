create table if not exists task_status(
    task text,
    username varchar(255),
    status integer not null,
    primary key (task, username),
    foreign key (status) references status_desc(status)
);
create table if not exists status_desc(
    status integer primary key,
    status_text text not null unique
);
insert or ignore into status_desc values
(0, 'pending'),
(1, 'in_progress'),
(2, 'done'),
(3, 'cancelled');
