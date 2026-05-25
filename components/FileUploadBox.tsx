import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

// definisikan tipe file dan props
type PickedFile = {
  name: string;
  uri: string;
  mimeType?: string | null;
  size?: number | null;
};

type FileUploadBoxProps = {
  onFileSelected?: (file: PickedFile | null) => void;
};

export default function FileUploadBox({ onFileSelected }: FileUploadBoxProps) {
  const [file, setFile] = useState<PickedFile | null>(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets.length > 0) {
        const picked = result.assets[0];
        const selectedFile: PickedFile = {
          name: picked.name ?? 'unknown',
          uri: picked.uri,
          mimeType: picked.mimeType ?? 'application/octet-stream',
          size: picked.size,
        };
        setFile(selectedFile);
        onFileSelected?.(selectedFile); // kirim ke parent
      } else {
        setFile(null);
        onFileSelected?.(null);
      }
    } catch (err) {
      console.error('Error picking document:', err);
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={pickDocument}>
      {file ? (
        <View style={styles.preview}>
          <Text style={styles.fileName}>{file.name}</Text>
        </View>
      ) : (
        <View style={styles.inner}>
          <Icon name="file" size={22} color={Colors.black} />
          <Text style={styles.title}>Tap untuk upload foto atau PDF</Text>
          <Text style={styles.subtitle}>Mendukung format: JPG, PNG, PDF</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    borderRadius: 10,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
    backgroundColor: '#fafafa',
  },
  inner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  subtitle: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  preview: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileName: {
    fontSize: 14,
    color: '#444',
  },
});
