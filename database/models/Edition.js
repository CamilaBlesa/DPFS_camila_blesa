module.exports = (sequelize, DataTypes) => {
  const Edition = sequelize.define(
    'Edition',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: 'editions',
      timestamps: false,
    }
  );

  Edition.associate = (models) => {
    Edition.belongsToMany(models.Movie, {
      as: 'movies',
      through: 'movie_editions',
      foreignKey: 'edition_id',
      otherKey: 'movie_id',
      timestamps: false,
    });
  };

  return Edition;
};
