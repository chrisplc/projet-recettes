import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

// table de liaison, avec la quantité et la case cochée
class ShoppingListItem extends Model { }

ShoppingListItem.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 1,
        validate: { min: { args: [0], msg: "La quantité doit être positive" } },
    },
    checked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    sequelize: connection,
});

export default ShoppingListItem;
