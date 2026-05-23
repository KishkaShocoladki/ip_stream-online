// ============================================================
// КОНФИГ ШАБЛОНА — меняй только здесь для другой темы
// ============================================================
//
// Активная тема: THEME
// Доступные темы: 'game', 'streamingArtist', 'streamingPlaylist', 'streamingSeries'
//
// game             — онлайн-игра: пользователи, персонажи, игры, атрибуты
// streamingArtist  — исполнители и альбомы: альбомы, треки, лейблы
// streamingPlaylist — пользователи и плейлисты: плейлисты, треки, исполнители
// streamingSeries  — сериалы: сериалы, сезоны, серии

const THEME = 'streamingPlaylist';

// ============================================================

const themes = {

  // ----------------------------------------------------------
  // Тема 1: Онлайн-игра
  // Пользователь создаёт персонажей, добавляет в избранное.
  // Игры crud-ит только админ.
  // У персонажей есть характеристики и атрибуты.
  // ----------------------------------------------------------
  game: {
    appName: 'GameVerse',
    themeKey: 'game',

    roles: {
      admin: 'admin',
      user: 'user',
    },

    user: { singular: 'Пользователь', plural: 'Пользователи' },

    // Главная сущность (которую создаёт пользователь)
    primary: {
      singular: 'Персонаж',
      plural: 'Персонажи',
      endpoint: 'characters',
      icon: 'person-badge',
    },

    // Вторичная сущность (которую crud-ит только админ)
    secondary: {
      singular: 'Игра',
      plural: 'Игры',
      endpoint: 'games',
      icon: 'joystick',
    },

    // Вспомогательная сущность (теги / категории / атрибуты)
    tag: {
      singular: 'Атрибут',
      plural: 'Атрибуты',
      endpoint: 'attributes',
      icon: 'lightning-charge',
    },

    // Избранное
    favorites: {
      enabled: true,
      label: 'Избранные персонажи',
      endpoint: 'favorites',
    },

    // Поля первичной сущности
    primaryFields: {
      name:        { key: 'name',        label: 'Имя',           type: 'text',     required: true },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
      game:        { key: 'gameId',      label: 'Игра',          type: 'select',   required: true, refEndpoint: 'games' },
      attributes:  { key: 'attributeIds',label: 'Атрибуты',      type: 'multiselect', required: false, refEndpoint: 'attributes' },
      health:      { key: 'health',      label: 'Здоровье',      type: 'number',   required: false },
      attack:      { key: 'attack',      label: 'Атака',         type: 'number',   required: false },
      defense:     { key: 'defense',     label: 'Защита',        type: 'number',   required: false },
      speed:       { key: 'speed',       label: 'Скорость',      type: 'number',   required: false },
      avatar:      { key: 'avatar',      label: 'Аватар (URL)',  type: 'text',     required: false },
    },

    // Поля вторичной сущности
    secondaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      genre:       { key: 'genre',       label: 'Жанр',          type: 'text',     required: false },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
      releaseYear: { key: 'releaseYear', label: 'Год выпуска',   type: 'number',   required: false },
      cover:       { key: 'cover',       label: 'Обложка (URL)', type: 'text',     required: false },
    },

    // Поля тега
    tagFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      type:        { key: 'type',        label: 'Тип',           type: 'text',     required: false },
      color:       { key: 'color',       label: 'Цвет',          type: 'color',    required: false },
    },

    // Фильтры для списка primary
    filters: [
      { key: 'gameId', label: 'Игра', refEndpoint: 'games' },
    ],

    // Что показывать на карточке primary
    primaryCard: {
      titleKey: 'name',
      subtitleRef: { key: 'gameId', refEndpoint: 'games', refLabel: 'name' },
      tagsKey: 'attributeIds',
      statsKeys: ['health', 'attack', 'defense', 'speed'],
      imageKey: 'avatar',
    },

    // Что показывать на карточке secondary
    secondaryCard: {
      titleKey: 'name',
      subtitleKey: 'genre',
      descKey: 'description',
      imageKey: 'cover',
      metaKey: 'releaseYear',
    },
  },

  // ----------------------------------------------------------
  // Тема 2: Стриминговый сервис — исполнители и альбомы
  // Исполнитель = пользователь; создаёт альбомы, добавляет треки.
  // Лейблы crud-ит только админ.
  // ----------------------------------------------------------
  streamingArtist: {
    appName: 'SoundWave',
    themeKey: 'streamingArtist',

    roles: {
      admin: 'admin',
      user: 'user',
    },

    user: { singular: 'Исполнитель', plural: 'Исполнители' },

    primary: {
      singular: 'Альбом',
      plural: 'Альбомы',
      endpoint: 'albums',
      icon: 'vinyl',
    },

    secondary: {
      singular: 'Лейбл',
      plural: 'Лейблы',
      endpoint: 'labels',
      icon: 'building',
    },

    tag: {
      singular: 'Трек',
      plural: 'Треки',
      endpoint: 'tracks',
      icon: 'music-note',
    },

    favorites: {
      enabled: true,
      label: 'Любимые альбомы',
      endpoint: 'favorites',
    },

    primaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
      label:       { key: 'labelId',     label: 'Лейбл',         type: 'select',   required: false, refEndpoint: 'labels' },
      genre:       { key: 'genre',       label: 'Жанр',          type: 'text',     required: false },
      year:        { key: 'year',        label: 'Год',            type: 'number',   required: false },
      cover:       { key: 'cover',       label: 'Обложка (URL)', type: 'text',     required: false },
    },

    secondaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      country:     { key: 'country',     label: 'Страна',        type: 'text',     required: false },
      founded:     { key: 'founded',     label: 'Основан',       type: 'number',   required: false },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
    },

    tagFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      duration:    { key: 'duration',    label: 'Длительность',  type: 'text',     required: false },
      albumId:     { key: 'albumId',     label: 'Альбом',        type: 'select',   required: true, refEndpoint: 'albums' },
      trackNumber: { key: 'trackNumber', label: '№ трека',       type: 'number',   required: false },
    },

    filters: [
      { key: 'labelId', label: 'Лейбл', refEndpoint: 'labels' },
      { key: 'genre',   label: 'Жанр',  type: 'text' },
    ],

    primaryCard: {
      titleKey: 'name',
      subtitleRef: { key: 'labelId', refEndpoint: 'labels', refLabel: 'name' },
      tagsKey: null,
      statsKeys: [],
      imageKey: 'cover',
      metaKey: 'genre',
    },

    secondaryCard: {
      titleKey: 'name',
      subtitleKey: 'country',
      descKey: 'description',
      imageKey: null,
      metaKey: 'founded',
    },
  },

  // ----------------------------------------------------------
  // Тема 3: Стриминговый сервис — пользователи и плейлисты
  // Пользователь создаёт плейлисты, добавляет треки.
  // Исполнителей и треки crud-ит только админ.
  // ----------------------------------------------------------
  streamingPlaylist: {
    appName: 'PlayList+',
    themeKey: 'streamingPlaylist',

    roles: {
      admin: 'admin',
      user: 'user',
    },

    user: { singular: 'Пользователь', plural: 'Пользователи' },

    primary: {
      singular: 'Плейлист',
      plural: 'Плейлисты',
      endpoint: 'playlists',
      icon: 'collection-play',
    },

    secondary: {
      singular: 'Исполнитель',
      plural: 'Исполнители',
      endpoint: 'artists',
      icon: 'person-circle',
    },

    tag: {
      singular: 'Трек',
      plural: 'Треки',
      endpoint: 'tracks',
      icon: 'music-note-beamed',
    },

    favorites: {
      enabled: true,
      label: 'Любимые плейлисты',
      endpoint: 'favorites',
    },

    primaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
      tracks:      { key: 'trackIds',    label: 'Треки',         type: 'multiselect', required: false, refEndpoint: 'tracks' },
      isPublic:    { key: 'isPublic',    label: 'Публичный',     type: 'checkbox', required: false },
      cover:       { key: 'cover',       label: 'Обложка (URL)', type: 'text',     required: false },
    },

    secondaryFields: {
      name:        { key: 'name',        label: 'Имя',           type: 'text',     required: true },
      genre:       { key: 'genre',       label: 'Жанр',          type: 'text',     required: false },
      country:     { key: 'country',     label: 'Страна',        type: 'text',     required: false },
      bio:         { key: 'bio',         label: 'Биография',     type: 'textarea', required: false },
      avatar:      { key: 'avatar',      label: 'Фото (URL)',    type: 'text',     required: false },
    },

    tagFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      artistId:    { key: 'artistId',    label: 'Исполнитель',   type: 'select',   required: true, refEndpoint: 'artists' },
      duration:    { key: 'duration',    label: 'Длительность',  type: 'text',     required: false },
      genre:       { key: 'genre',       label: 'Жанр',          type: 'text',     required: false },
    },

    filters: [
      { key: 'isPublic', label: 'Публичные', type: 'boolean' },
    ],

    primaryCard: {
      titleKey: 'name',
      subtitleRef: null,
      tagsKey: 'trackIds',
      statsKeys: [],
      imageKey: 'cover',
      metaKey: 'description',
    },

    secondaryCard: {
      titleKey: 'name',
      subtitleKey: 'genre',
      descKey: 'bio',
      imageKey: 'avatar',
      metaKey: 'country',
    },
  },

  // ----------------------------------------------------------
  // Тема 4: Стриминговый сервис — сериалы
  // Пользователь только просматривает.
  // Админ создаёт сериал → сезоны → серии.
  // ----------------------------------------------------------
  streamingSeries: {
    appName: 'SeriesHub',
    themeKey: 'streamingSeries',

    roles: {
      admin: 'admin',
      user: 'user',
    },

    user: { singular: 'Пользователь', plural: 'Пользователи' },

    primary: {
      singular: 'Сериал',
      plural: 'Сериалы',
      endpoint: 'series',
      icon: 'tv',
    },

    secondary: {
      singular: 'Сезон',
      plural: 'Сезоны',
      endpoint: 'seasons',
      icon: 'collection',
    },

    tag: {
      singular: 'Серия',
      plural: 'Серии',
      endpoint: 'episodes',
      icon: 'play-circle',
    },

    favorites: {
      enabled: true,
      label: 'Мой список',
      endpoint: 'favorites',
    },

    // В этой теме пользователь ничего не создаёт — только просматривает
    userCanCreate: false,

    primaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
      genre:       { key: 'genre',       label: 'Жанр',          type: 'text',     required: false },
      year:        { key: 'year',        label: 'Год выхода',    type: 'number',   required: false },
      country:     { key: 'country',     label: 'Страна',        type: 'text',     required: false },
      cover:       { key: 'cover',       label: 'Обложка (URL)', type: 'text',     required: false },
      rating:      { key: 'rating',      label: 'Рейтинг',       type: 'number',   required: false },
    },

    secondaryFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      seriesId:    { key: 'seriesId',    label: 'Сериал',        type: 'select',   required: true, refEndpoint: 'series' },
      number:      { key: 'number',      label: 'Номер сезона',  type: 'number',   required: true },
      year:        { key: 'year',        label: 'Год',           type: 'number',   required: false },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
    },

    tagFields: {
      name:        { key: 'name',        label: 'Название',      type: 'text',     required: true },
      seasonId:    { key: 'seasonId',    label: 'Сезон',         type: 'select',   required: true, refEndpoint: 'seasons' },
      number:      { key: 'number',      label: 'Номер серии',   type: 'number',   required: true },
      duration:    { key: 'duration',    label: 'Длительность',  type: 'text',     required: false },
      description: { key: 'description', label: 'Описание',      type: 'textarea', required: false },
    },

    filters: [
      { key: 'genre',   label: 'Жанр',   type: 'text' },
      { key: 'country', label: 'Страна', type: 'text' },
    ],

    primaryCard: {
      titleKey: 'name',
      subtitleRef: null,
      tagsKey: null,
      statsKeys: ['rating'],
      imageKey: 'cover',
      metaKey: 'genre',
    },

    secondaryCard: {
      titleKey: 'name',
      subtitleKey: 'number',
      descKey: 'description',
      imageKey: null,
      metaKey: 'year',
    },
  },
};

export const APP_CONFIG = themes[THEME];
export const CURRENT_THEME = THEME;
