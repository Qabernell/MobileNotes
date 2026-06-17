import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MainLayout() {
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: '#f8f9fa' } }}>
      {/* Основные вкладки */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Мои заметки',
          tabBarLabel: 'Главная',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="topics"
        options={{
          title: 'Темы',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="folder-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedules"
        options={{
          title: 'Расписание',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="media"
        options={{
          title: 'Медиа',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="images-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Скрытые экраны (не показываются в панели, но доступны по маршрутам) */}
      <Tabs.Screen name="noteid" options={{ href: null, title: 'Заметка' }} />
      <Tabs.Screen name="add-note" options={{ href: null, title: 'Добавить заметку' }} />
      <Tabs.Screen name="edit-note" options={{ href: null, title: 'Редактирование' }} />
      <Tabs.Screen name="share-note" options={{ href: null, title: 'Поделиться' }} />
    </Tabs>
  );
}