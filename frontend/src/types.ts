export type ID = string;

export interface Tag {
    _id: ID;
    name: string;
    color: string;
}

export interface Participant {
    _id: ID;
    name: string;
    email: string;
}

export interface EventItem {
    _id: ID;
    title: string;
    description?: string;
    location: string;
    date: string;
    image?: string;
    tags: Tag[];
    participants: Participant[];
}
