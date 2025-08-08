import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FILTERS = {
  all: 'All',
  completed: 'Completed',
  pending: 'Pending',
};

export default function App() {
  const [task, setTask] = useState('');
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Load todos from AsyncStorage on app start
  useEffect(() => {
    AsyncStorage.getItem('@todos').then(saved => {
      if (saved) setTodos(JSON.parse(saved));
    });
  }, []);

  // Save todos to AsyncStorage whenever todos change
  useEffect(() => {
    AsyncStorage.setItem('@todos', JSON.stringify(todos));
  }, [todos]);

  const addOrEditTodo = () => {
    if (!task.trim()) return;
    if (editing) {
      setTodos(todos.map(todo =>
        todo.id === editingId
          ? { ...todo, text: task }
          : todo
      ));
      setEditing(false);
      setEditingId(null);
    } else {
      setTodos([
        ...todos,
        { id: Date.now().toString(), text: task, completed: false }
      ]);
    }
    setTask('');
  };

  const toggleCompletion = (id) =>
    setTodos(todos.map(todo =>
      todo.id === id
        ? { ...todo, completed: !todo.completed }
        : todo
    ));

  const deleteTodo = (id) =>
    setTodos(todos.filter(todo => todo.id !== id));

  const startEditing = (id, text) => {
    setTask(text);
    setEditing(true);
    setEditingId(id);
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'completed') return todo.completed;
    if (filter === 'pending') return !todo.completed;
    return true;
  });

  const renderItem = ({ item }) => (
    <View style={styles.todoRow}>
      <TouchableOpacity
        onPress={() => toggleCompletion(item.id)}
        style={styles.flexGrow}
      >
        <Text
          style={[
            styles.todoText,
            item.completed && styles.completed,
          ]}
        >
          {item.text}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => startEditing(item.id, item.text)}
      >
        <Text style={styles.buttonText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteTodo(item.id)}
      >
        <Text style={styles.buttonText}>Del</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo List</Text>

      {/* Filter buttons */}
      <View style={styles.filterRow}>
        {Object.entries(FILTERS).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.filterButton,
              filter === key && styles.filterButtonActive,
            ]}
            onPress={() => setFilter(key)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === key && styles.filterButtonTextActive,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Input and Add/Edit button */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a new task"
          value={task}
          onChangeText={setTask}
        />
        <Button
          title={editing ? "Save" : "Add"}
          onPress={addOrEditTodo}
        />
      </View>

      {/* Todo list */}
      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, marginTop: 40 },
  title: { fontSize: 32, marginBottom: 24, fontWeight: 'bold', textAlign: 'center' },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  filterButton: {
    marginHorizontal: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#ddd',
  },
  filterButtonActive: {
    backgroundColor: '#6200EE',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#444',
  },
  filterButtonTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    marginRight: 8,
  },
  todoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  flexGrow: { flex: 1 },
  todoText: { fontSize: 18 },
  completed: { textDecorationLine: 'line-through', color: '#999' },
  editButton: {
    backgroundColor: '#03A9F4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
