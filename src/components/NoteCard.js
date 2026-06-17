import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { FLASK_STATIC_URL } from '../config';

const NoteCard = ({ note, onPress, onDelete }) => {
  const imageUrl = note.thumbnail ? `${FLASK_STATIC_URL}${note.thumbnail}` : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {imageUrl && <Image source={{ uri: imageUrl }} style={styles.image} />}
      <View style={styles.body}>
        <Text style={styles.title}>{note.title}</Text>
        <Text numberOfLines={2} style={styles.content}>{note.content}</Text>
      </View>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteText}>X</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default NoteCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 2,
    alignItems: 'center',
  },
  image: { width: 80, height: 80, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
  body: { flex: 1, padding: 10 },
  title: { fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  content: { color: '#555' },
  deleteBtn: { padding: 12 },
  deleteText: { color: 'red', fontWeight: 'bold' },
});