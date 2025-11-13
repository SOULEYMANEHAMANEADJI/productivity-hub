import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Lire db.json
const dbPath = join(__dirname, '..', 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

console.log('🧪 Tests Automatiques des Modules\n');

let errors = [];
let warnings = [];
let passed = 0;
let failed = 0;

// Test 1: Format JSON Server
console.log('📋 Test 1: Format JSON Server');
try {
  const requiredArrays = [
    'pomodoroSessions', 'tasks', 'notes', 'habits', 'timeEntries',
    'folders', 'appNotifications'
  ];
  
  const requiredSingleObjects = [
    'pomodoroSettings', 'columns', 'todoFilter', 'habitCompletions',
    'appTheme', 'appSidebarCollapsed'
  ];
  
  const requiredEmptyArrays = [
    'pomodoroCurrentSession', 'notesActiveNoteId', 'timeActiveEntry'
  ];
  
  // Vérifier les tableaux
  requiredArrays.forEach(key => {
    if (!Array.isArray(db[key])) {
      errors.push(`❌ ${key} doit être un tableau, trouvé: ${typeof db[key]}`);
      failed++;
    } else {
      console.log(`  ✅ ${key}: tableau de ${db[key].length} éléments`);
      passed++;
    }
  });
  
  // Vérifier les objets simples (doivent être des tableaux)
  requiredSingleObjects.forEach(key => {
    if (!Array.isArray(db[key])) {
      errors.push(`❌ ${key} doit être un tableau pour JSON Server`);
      failed++;
    } else if (db[key].length === 0) {
      warnings.push(`⚠️  ${key}: tableau vide (devrait avoir au moins 1 élément)`);
    } else if (db[key].length > 1) {
      warnings.push(`⚠️  ${key}: ${db[key].length} éléments (devrait avoir 1 seul élément)`);
    } else {
      console.log(`  ✅ ${key}: tableau avec 1 élément`);
      passed++;
    }
  });
  
  // Vérifier les tableaux vides
  requiredEmptyArrays.forEach(key => {
    if (!Array.isArray(db[key])) {
      errors.push(`❌ ${key} doit être un tableau`);
      failed++;
    } else {
      console.log(`  ✅ ${key}: tableau vide (OK)`);
      passed++;
    }
  });
  
  // Vérifier timeProjects
  if (!Array.isArray(db.timeProjects)) {
    errors.push(`❌ timeProjects doit être un tableau`);
    failed++;
  } else {
    const allHaveName = db.timeProjects.every(p => p.name || typeof p === 'string');
    if (!allHaveName && db.timeProjects.length > 0) {
      errors.push(`❌ timeProjects: tous les éléments doivent avoir un champ 'name'`);
      failed++;
    } else {
      console.log(`  ✅ timeProjects: tableau de ${db.timeProjects.length} projets`);
      passed++;
    }
  }
} catch (error) {
  errors.push(`❌ Erreur lors du test de format: ${error.message}`);
  failed++;
}

console.log('\n📊 Test 2: Cohérence des données');

// Test 2: Cohérence Notes
try {
  const notes = db.notes || [];
  const folders = db.folders || [];
  const folderIds = folders.map(f => f.id);
  
  notes.forEach(note => {
    if (note.folderId && !folderIds.includes(note.folderId)) {
      warnings.push(`⚠️  Note "${note.title}" a un folderId "${note.folderId}" qui n'existe pas`);
    }
  });
  
  console.log(`  ✅ Notes: ${notes.length} notes, ${folders.length} dossiers`);
  passed++;
} catch (error) {
  errors.push(`❌ Erreur cohérence notes: ${error.message}`);
  failed++;
}

// Test 3: Cohérence Todo
try {
  const tasks = db.tasks || [];
  const columns = db.columns[0] || {};
  const allTaskIds = new Set(tasks.map(t => t.id));
  
  // Vérifier que toutes les tâches dans les colonnes existent
  Object.values(columns).forEach(column => {
    if (column.taskIds) {
      column.taskIds.forEach(taskId => {
        if (!allTaskIds.has(taskId)) {
          errors.push(`❌ Tâche ${taskId} dans colonne ${column.id} n'existe pas`);
          failed++;
        }
      });
    }
  });
  
  // Vérifier que toutes les tâches sont dans une colonne
  const tasksInColumns = new Set();
  Object.values(columns).forEach(column => {
    if (column.taskIds) {
      column.taskIds.forEach(taskId => tasksInColumns.add(taskId));
    }
  });
  
  tasks.forEach(task => {
    if (!tasksInColumns.has(task.id)) {
      warnings.push(`⚠️  Tâche "${task.title}" n'est dans aucune colonne`);
    }
  });
  
  console.log(`  ✅ Todo: ${tasks.length} tâches, colonnes cohérentes`);
  passed++;
} catch (error) {
  errors.push(`❌ Erreur cohérence todo: ${error.message}`);
  failed++;
}

// Test 4: Cohérence Habits
try {
  const habits = db.habits || [];
  const completions = db.habitCompletions[0] || {};
  const habitIds = habits.map(h => h.id);
  
  Object.keys(completions).forEach(key => {
    if (key !== 'id' && !habitIds.includes(key)) {
      warnings.push(`⚠️  Complétions pour habitude ${key} qui n'existe pas`);
    }
  });
  
  console.log(`  ✅ Habits: ${habits.length} habitudes, complétions cohérentes`);
  passed++;
} catch (error) {
  errors.push(`❌ Erreur cohérence habits: ${error.message}`);
  failed++;
}

// Test 5: Structure des objets
console.log('\n🔍 Test 3: Structure des objets');

// Vérifier pomodoroSettings
try {
  const settings = db.pomodoroSettings[0];
  const requiredFields = ['focusTime', 'shortBreak', 'longBreak', 'longBreakInterval'];
  requiredFields.forEach(field => {
    if (!(field in settings)) {
      errors.push(`❌ pomodoroSettings manque le champ: ${field}`);
      failed++;
    }
  });
  if (settings && requiredFields.every(f => f in settings)) {
    console.log(`  ✅ pomodoroSettings: structure correcte`);
    passed++;
  }
} catch (error) {
  errors.push(`❌ Erreur structure pomodoroSettings: ${error.message}`);
  failed++;
}

// Vérifier columns
try {
  const columns = db.columns[0];
  if (columns && columns.todo && columns.inProgress && columns.done) {
    console.log(`  ✅ columns: structure correcte`);
    passed++;
  } else {
    errors.push(`❌ columns: structure incorrecte`);
    failed++;
  }
} catch (error) {
  errors.push(`❌ Erreur structure columns: ${error.message}`);
  failed++;
}

// Résumé
console.log('\n' + '='.repeat(50));
console.log('📊 RÉSUMÉ DES TESTS');
console.log('='.repeat(50));
console.log(`✅ Tests réussis: ${passed}`);
console.log(`❌ Tests échoués: ${failed}`);

if (warnings.length > 0) {
  console.log(`\n⚠️  AVERTISSEMENTS (${warnings.length}):`);
  warnings.forEach(w => console.log(`  ${w}`));
}

if (errors.length > 0) {
  console.log(`\n❌ ERREURS (${errors.length}):`);
  errors.forEach(e => console.log(`  ${e}`));
  process.exit(1);
} else {
  console.log('\n✅ Tous les tests sont passés !');
  process.exit(0);
}

