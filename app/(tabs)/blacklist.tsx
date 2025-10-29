import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBlockedContacts, toggleBlockContact } from "@/apis/contact.api";

export default function BlacklistScreen() {
  const queryClient = useQueryClient();

  // Lấy danh sách liên hệ bị chặn
  const { data: contacts, isLoading, isError, refetch } = useQuery({
    queryKey: ["blockedContacts"],
    queryFn: getBlockedContacts,
  });

  // Mutation để bỏ chặn
  const unblockMutation = useMutation({
    mutationFn: (id: string) => toggleBlockContact(id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["blockedContacts"] });
      queryClient.invalidateQueries({ queryKey: ["contacts"] }); // Đồng bộ danh bạ
      Alert.alert("Thành công", `${updated.name} đã được bỏ chặn.`);
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể bỏ chặn liên hệ.");
    },
  });

  // Giả lập refresh khi quay lại tab
  useFocusEffect(
    React.useCallback(() => {
      refetch(); // Lấy lại danh sách khi tab focus
    }, [refetch])
  );

  const handleUnblock = (id: string) => {
    unblockMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 20 }}>Đang tải...</Text>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 20, color: "red" }}>
          Lỗi khi tải danh sách
        </Text>
      </SafeAreaView>
    );
  }

  const blockedContacts = contacts?.filter((c) => c.isBlocked) || [];

  return (
    <SafeAreaView style={styles.container}>
      {blockedContacts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="shield-outline" size={60} color="#ccc" />
          <Text style={styles.emptyText}>Danh sách đen trống</Text>
        </View>
      ) : (
        <FlatList
          data={blockedContacts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemContainer}>
              <View>
                <Text style={styles.nameText}>{item.name}</Text>
                <Text style={styles.phoneText}>{item.phone}</Text>
              </View>
              <TouchableOpacity
                style={styles.unblockButton}
                onPress={() => handleUnblock(item.id)}
              >
                <Text style={styles.unblockButtonText}>Bỏ chặn</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9f9f9" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 18, color: "#aaa", marginTop: 10 },
  itemContainer: {
    backgroundColor: "white",
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
  },
  nameText: { fontSize: 16, fontWeight: "600" },
  phoneText: { fontSize: 14, color: "#555", marginTop: 2 },
  unblockButton: {
    backgroundColor: "#34C759",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  unblockButtonText: { color: "white", fontWeight: "bold" },
});
