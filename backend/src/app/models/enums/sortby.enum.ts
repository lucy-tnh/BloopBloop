export enum SortBy {
    ALPHABETICAL_ASC = 'b.title ASC, b.id ASC',
    ALPHABETICAL_DESC = 'b.title DESC, b.id ASC',
    REACTIONS_ASC = 'count(distinct br.id) ASC, b.id ASC',
    REACTIONS_DESC = 'count(distinct br.id) DESC, b.id ASC',
    CREATED_ASC = 'b.creation_date ASC, b.id ASC',
    CREATED_DESC = 'b.creation_date DESC, b.id ASC'
}