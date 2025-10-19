import {Schema, model, Types} from 'mongoose';

interface ITag {
    name: string;
    color?: string;
    relatedEvents : Types.ObjectId[]; //Referenzen auf Event-Dokumente
}

const tagSchema = new Schema<ITag>({
    name: {type: String, required: true},
    color: {type: String},
    relatedEvents: [{type: Schema.Types.ObjectId, ref: 'Event'}],
})
// relatedEvents erlaubt uns, die Relation zu Events zu speichern.
//ref: "Event" sorgt dafür, dass wir später population verwenden können.
export const TagModel = model<ITag>('Tag', tagSchema);
