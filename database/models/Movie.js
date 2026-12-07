module.exports = (sequelize, DataTypes) => {
  const Movie = sequelize.define(
    'Movie',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      shortDesc: {
        type: DataTypes.STRING(200),
        allowNull: true,
        field: 'short_desc',
      },
      image: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: '',
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      director: {
        type: DataTypes.STRING(120),
        allowNull: true,
        defaultValue: 'Equipo CamiStar',
      },
      year: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: true,
        defaultValue: 2026,
      },
      duration: {
        type: DataTypes.STRING(30),
        allowNull: true,
        defaultValue: '110 min',
      },
      rating: {
        type: DataTypes.DECIMAL(2, 1),
        allowNull: true,
        defaultValue: 4.8,
      },
      badge: {
        type: DataTypes.STRING(60),
        allowNull: true,
        defaultValue: '4K · URL EMAIL',
      },
      featured: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      categoryId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'category_id',
      },
    },
    {
      tableName: 'movies',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Movie.associate = (models) => {
    Movie.belongsTo(models.Category, {
      as: 'category',
      foreignKey: 'category_id',
    });

    Movie.belongsToMany(models.Edition, {
      as: 'editions',
      through: 'movie_editions',
      foreignKey: 'movie_id',
      otherKey: 'edition_id',
      timestamps: false,
    });
  };

  return Movie;
};
