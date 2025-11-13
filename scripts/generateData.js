import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Fonction pour générer un ID unique
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

// Fonction pour générer une date aléatoire dans les 30 derniers jours
const randomDate = (daysAgo = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);
  return date.toISOString();
};

// Générer des données Pomodoro
const generatePomodoroSessions = () => {
  const sessions = [];
  const types = ['focus', 'short-break', 'long-break'];
  const usedStartTimes = new Set(); // Pour éviter les doublons de startTime
  
  for (let i = 0; i < 50; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const duration = type === 'focus' ? 25 : type === 'short-break' ? 5 : 15;
    const daysAgo = Math.floor(Math.random() * 30);
    
    let startTime = randomDate(daysAgo);
    
    // Éviter les doublons de startTime (ajuster de quelques minutes si nécessaire)
    let counter = 0;
    while (usedStartTimes.has(startTime) && counter < 20) {
      const adjusted = new Date(startTime);
      adjusted.setMinutes(adjusted.getMinutes() + counter * 5);
      startTime = adjusted.toISOString();
      counter++;
    }
    
    usedStartTimes.add(startTime);
    
    sessions.push({
      id: generateId(),
      type,
      duration,
      startTime,
      completed: Math.random() > 0.1, // 90% de complétion
    });
  }
  
  return sessions;
};

// Générer des tâches
const generateTasks = () => {
  const tasks = [];
  const titles = [
    'Réviser le cours de React',
    'Faire les exercices de JavaScript',
    'Préparer la présentation',
    'Répondre aux emails',
    'Faire du sport',
    'Lire un livre',
    'Apprendre TypeScript',
    'Créer un portfolio',
    'Organiser le bureau',
    'Planifier la semaine',
    'Faire les courses',
    'Appeler la famille',
    'Réparer l\'ordinateur',
    'Écrire un article',
    'Apprendre une nouvelle langue',
  ];
  
  const descriptions = [
    'Important à faire cette semaine',
    'Priorité haute',
    'À ne pas oublier',
    'Deadline proche',
    'Projet personnel',
  ];
  
  const tags = ['travail', 'personnel', 'urgent', 'important', 'projet', 'cours'];
  const priorities = ['low', 'medium', 'high'];
  const columns = ['todo', 'inProgress', 'done'];
  const usedTitles = new Set(); // Pour éviter les doublons
  
  for (let i = 0; i < 30; i++) {
    let baseTitle = titles[Math.floor(Math.random() * titles.length)];
    let title = `${baseTitle} ${i + 1}`;
    
    // Éviter les doublons de titres
    let counter = 1;
    while (usedTitles.has(title)) {
      title = `${baseTitle} ${i + 1} (${counter})`;
      counter++;
    }
    usedTitles.add(title);
    
    const taskTags = [];
    const numTags = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < numTags; j++) {
      const tag = tags[Math.floor(Math.random() * tags.length)];
      if (!taskTags.includes(tag)) {
        taskTags.push(tag);
      }
    }
    
    const daysAgo = Math.floor(Math.random() * 20);
    const dueDate = Math.random() > 0.5 ? randomDate(Math.floor(Math.random() * 10)) : null;
    const column = columns[Math.floor(Math.random() * columns.length)];
    const completed = column === 'done';
    
    tasks.push({
      id: generateId(),
      title,
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      tags: taskTags,
      dueDate,
      createdAt: randomDate(daysAgo),
      updatedAt: randomDate(Math.floor(Math.random() * daysAgo)),
      completedAt: completed ? randomDate(Math.floor(Math.random() * daysAgo)) : null,
    });
  }
  
  return tasks;
};

// Générer des notes
const generateNotes = () => {
  const notes = [];
  const titles = [
    'Notes de cours React',
    'Idées de projet',
    'Recettes de cuisine',
    'Liste de lecture',
    'Objectifs 2024',
    'Réflexions personnelles',
    'Notes de réunion',
    'Plan de formation',
    'Journal de bord',
    'Brainstorming',
  ];
  
  const contents = [
    '# Titre\n\nContenu de la note avec du **markdown**.\n\n- Liste\n- À faire\n- Notes',
    '## Section\n\nTexte important ici.',
    '### Sous-section\n\n- Point 1\n- Point 2\n- Point 3',
  ];
  
  const tags = ['cours', 'personnel', 'travail', 'idées', 'important'];
  const folders = ['default', 'travail', 'personnel'];
  const usedTitles = new Set(); // Pour éviter les doublons
  
  for (let i = 0; i < 20; i++) {
    let baseTitle = titles[Math.floor(Math.random() * titles.length)];
    let title = `${baseTitle} ${i + 1}`;
    
    // Éviter les doublons de titres
    let counter = 1;
    while (usedTitles.has(title)) {
      title = `${baseTitle} ${i + 1} (${counter})`;
      counter++;
    }
    usedTitles.add(title);
    
    const noteTags = [];
    const numTags = Math.floor(Math.random() * 3);
    for (let j = 0; j < numTags; j++) {
      const tag = tags[Math.floor(Math.random() * tags.length)];
      if (!noteTags.includes(tag)) {
        noteTags.push(tag);
      }
    }
    
    const daysAgo = Math.floor(Math.random() * 30);
    
    notes.push({
      id: generateId(),
      title,
      content: contents[Math.floor(Math.random() * contents.length)],
      folderId: folders[Math.floor(Math.random() * folders.length)],
      tags: noteTags,
      pinned: Math.random() > 0.8,
      createdAt: randomDate(daysAgo),
      updatedAt: randomDate(Math.floor(Math.random() * daysAgo)),
    });
  }
  
  return notes;
};

// Générer des habitudes
const generateHabits = () => {
  const habits = [];
  const names = [
    'Boire 2L d\'eau',
    'Faire du sport',
    'Lire 30 minutes',
    'Méditer',
    'Écrire dans le journal',
    'Apprendre quelque chose de nouveau',
    'Faire le ménage',
    'Appeler un proche',
    'Faire une promenade',
    'Pratiquer la gratitude',
  ];
  
  const icons = ['🎯', '💪', '📚', '🧘', '✍️', '💧', '🏃', '📞', '🚶', '🙏'];
  const colors = [
    '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  ];
  const usedNames = new Set(); // Pour éviter les doublons
  
  for (let i = 0; i < 8; i++) {
    let name = names[i];
    
    // Éviter les doublons de noms
    let counter = 1;
    while (usedNames.has(name)) {
      name = `${names[i]} ${counter}`;
      counter++;
    }
    usedNames.add(name);
    
    habits.push({
      id: generateId(),
      name,
      icon: icons[i],
      color: colors[i],
      frequency: Math.random() > 0.2 ? 'daily' : 'weekly',
      goal: Math.floor(Math.random() * 3) + 1,
      createdAt: randomDate(Math.floor(Math.random() * 60)),
      reminder: null,
    });
  }
  
  return habits;
};

// Générer des complétions d'habitudes
const generateHabitCompletions = (habits) => {
  const completions = {};
  
  habits.forEach(habit => {
    const habitCompletions = {};
    // Générer des complétions pour les 30 derniers jours
    for (let i = 0; i < 30; i++) {
      if (Math.random() > 0.3) { // 70% de complétion
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        habitCompletions[dateStr] = true;
      }
    }
    completions[habit.id] = habitCompletions;
  });
  
  return completions;
};

// Générer des entrées de temps
const generateTimeEntries = () => {
  const entries = [];
  const projects = ['Travail', 'Personnel', 'Apprentissage', 'Réunions', 'Projet React'];
  const descriptions = [
    'Développement frontend',
    'Réunion d\'équipe',
    'Apprentissage React',
    'Code review',
    'Documentation',
    'Tests',
    'Design',
  ];
  const usedCombinations = new Set(); // Pour éviter les doublons exacts
  
  for (let i = 0; i < 40; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const startTime = randomDate(daysAgo);
    // const start = new Date(startTime); // Non utilisé
    const duration = Math.floor(Math.random() * 180) + 15; // 15 min à 3h
    // const end = new Date(start.getTime() + duration * 60000); // Non utilisé
    
    const project = projects[Math.floor(Math.random() * projects.length)];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    
    // Créer une clé unique pour éviter les doublons exacts
    const combinationKey = `${project}-${description}-${startTime}`;
    
    // Si cette combinaison existe déjà, ajuster légèrement
    let finalStartTime = startTime;
    let counter = 0;
    while (usedCombinations.has(combinationKey) && counter < 10) {
      const adjustedStart = new Date(startTime);
      adjustedStart.setMinutes(adjustedStart.getMinutes() + counter * 5);
      finalStartTime = adjustedStart.toISOString();
      counter++;
    }
    
    usedCombinations.add(combinationKey);
    
    const finalStart = new Date(finalStartTime);
    const finalEnd = new Date(finalStart.getTime() + duration * 60000);
    
    entries.push({
      id: generateId(),
      project,
      description,
      startTime: finalStartTime,
      endTime: finalEnd.toISOString(),
      tags: [],
    });
  }
  
  return entries;
};

// Générer les dossiers de notes
const generateFolders = () => {
  return [
    {
      id: 'default',
      name: 'Par défaut',
      color: '#6b7280',
      parentId: null,
    },
    {
      id: generateId(),
      name: 'Travail',
      color: '#0ea5e9',
      parentId: null,
    },
    {
      id: generateId(),
      name: 'Personnel',
      color: '#10b981',
      parentId: null,
    },
  ];
};

// Générer les colonnes de tâches
const generateColumns = (tasks) => {
  const todoIds = [];
  const inProgressIds = [];
  const doneIds = [];
  
  tasks.forEach(task => {
    // Distribuer aléatoirement mais logiquement
    const rand = Math.random();
    if (task.completedAt) {
      doneIds.push(task.id);
    } else if (rand > 0.6) {
      inProgressIds.push(task.id);
    } else {
      todoIds.push(task.id);
    }
  });
  
  return {
    todo: { id: 'todo', title: 'À faire', taskIds: todoIds },
    inProgress: { id: 'inProgress', title: 'En cours', taskIds: inProgressIds },
    done: { id: 'done', title: 'Terminé', taskIds: doneIds },
  };
};

// Générer toutes les données
const generateData = () => {
  const pomodoroSessions = generatePomodoroSessions();
  const tasks = generateTasks();
  const notes = generateNotes();
  const habits = generateHabits();
  const habitCompletions = generateHabitCompletions(habits);
  const timeEntries = generateTimeEntries();
  const folders = generateFolders();
  const columns = generateColumns(tasks);
  
  // JSON Server ne supporte que les tableaux d'objets
  // On transforme les objets simples en tableaux avec un seul élément
  return {
    pomodoroSessions,
    pomodoroSettings: [{
      id: 1,
      focusTime: 25,
      shortBreak: 5,
      longBreak: 15,
      longBreakInterval: 4,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundEnabled: true,
      notificationsEnabled: true,
    }],
    pomodoroCurrentSession: [], // Tableau vide si null
    tasks,
    columns: [{
      id: 1,
      ...columns,
    }],
    todoFilter: [{
      id: 1,
      priority: 'all',
      tags: [],
      search: '',
    }],
    notes,
    folders,
    notesActiveNoteId: [], // Tableau vide si null
    habits,
    habitCompletions: [{
      id: 1,
      ...habitCompletions,
    }],
    timeEntries,
    timeActiveEntry: [], // Tableau vide si null
    timeProjects: ['Travail', 'Personnel', 'Apprentissage', 'Réunions', 'Autre'].map((name, index) => ({
      id: index + 1,
      name,
    })),
    appTheme: [{
      id: 1,
      value: 'light',
    }],
    appSidebarCollapsed: [{
      id: 1,
      value: false,
    }],
    appNotifications: [],
  };
};

// Écrire le fichier db.json
const data = generateData();
const dbPath = join(__dirname, '..', 'db.json');

fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('✅ Données générées avec succès dans db.json');
console.log(`📊 Statistiques:`);
console.log(`   - Sessions Pomodoro: ${data.pomodoroSessions.length}`);
console.log(`   - Tâches: ${data.tasks.length}`);
console.log(`   - Notes: ${data.notes.length}`);
console.log(`   - Habitudes: ${data.habits.length}`);
console.log(`   - Entrées de temps: ${data.timeEntries.length}`);

