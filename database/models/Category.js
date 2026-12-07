module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define(
    'Category',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(60),
        allowNull: false,
        unique: true,
      },
      slug: {
        type: DataTypes.STRING(60),
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: 'categories',
      timestamps: false,
    }
  );

  Category.associate = (models) => {
    Category.hasMany(models.Movie, {
      as: 'movies',
      foreignKey: 'category_id',
    });
  };

  return Category;
};
