import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import TodoScreen from '../screens/todoScreen';
import LoginScreen from '../screens/loginScreen';
import RegisterScreen from '../screens/registerScreen';
import useAuthStore from '../store/useAuthStore';
import useTodoStore from '../store/useTodoStore';
import useThemeStore, { themeColors } from '../store/useThemeStore';

type AuthScreen = 'login' | 'register';

export default function Index() {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');

  const session = useAuthStore((s) => s.session);
  const loading = useAuthStore((s) => s.loading);
  const init = useAuthStore((s) => s.init);

  const fetchTodos = useTodoStore((s) => s.fetchTodos);
  const resetTodos = useTodoStore((s) => s.reset);

  const theme = useThemeStore((s) => s.theme);
  const colors = themeColors[theme];

  useEffect(() => {
    const unsubscribe = init();
    return unsubscribe;
  }, [init]);

  useEffect(() => {
    if (session) {
      fetchTodos();
    } else {
      resetTodos();
    }
  }, [session, fetchTodos, resetTodos]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (session) {
    return <TodoScreen />;
  }

  if (authScreen === 'login') {
    return <LoginScreen onNavigateToRegister={() => setAuthScreen('register')} />;
  }

  return <RegisterScreen onNavigateToLogin={() => setAuthScreen('login')} />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});