import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTodoStore from '../store/useTodoStore';
import useThemeStore, { themeColors } from '../store/useThemeStore';
import useAuthStore from '../store/useAuthStore';
import { Todo } from '../store/types';

export default function TodoScreen() {
  const [input, setInput] = useState<string>('');

  const todos = useTodoStore((state) => state.todos);
  const addTodo = useTodoStore((state) => state.addTodo);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const removeTodo = useTodoStore((state) => state.removeTodo);

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const colors = themeColors[theme];

  const userEmail = useAuthStore((state) => state.user?.email);
  const signOut = useAuthStore((state) => state.signOut);

  const remainingCount = todos.filter((t) => !t.done).length;

  const handleAdd = () => {
    addTodo(input);
    setInput('');
  };

  const renderItem: ListRenderItem<Todo> = ({ item }) => (
    <View style={[styles.todoItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <TouchableOpacity
        style={styles.checkboxRow}
        onPress={() => toggleTodo(item.id)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkbox,
            { borderColor: colors.primary },
            item.done && { backgroundColor: colors.primary },
          ]}
        >
          {item.done && <Text style={styles.checkboxMark}>✓</Text>}
        </View>
        <Text
          style={[
            styles.todoText,
            { color: colors.text },
            item.done && styles.todoTextDone,
          ]}
        >
          {item.text}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => removeTodo(item.id)}>
        <Text style={[styles.deleteBtn, { color: colors.danger }]}>Hapus</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>To-Do List</Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>
            {remainingCount} tersisa dari {todos.length} total
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.themeBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={toggleTheme}
          >
            <Text style={{ color: colors.text }}>
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.themeBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={signOut}
          >
            <Text style={{ color: colors.danger }}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {userEmail && (
        <Text style={[styles.userEmail, { color: colors.subtext }]}>
          Masuk sebagai {userEmail}
        </Text>
      )}

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
          ]}
          placeholder="Tulis todo baru..."
          placeholderTextColor={colors.subtext}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={handleAdd}
        >
          <Text style={styles.addBtnText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.subtext }]}>
            Belum ada todo. Tambahkan satu di atas!
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  userEmail: {
    fontSize: 12,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  addBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 24,
  },
  todoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  todoText: {
    fontSize: 15,
    flexShrink: 1,
  },
  todoTextDone: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  deleteBtn: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
  },
});