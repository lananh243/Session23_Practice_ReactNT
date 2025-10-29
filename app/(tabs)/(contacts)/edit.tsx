// app/(tabs)/(contacts)/edit.tsx
import { getContactById, updateContact } from "@/apis/contact.api";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import * as yup from "yup";
import ContactForm from "../../../components/ContactForm";
import { ContactFormData, ContactTag } from "../../../types";

const phoneRegExp = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
const schema = yup.object().shape({
  name: yup
    .string()
    .required("Tên là bắt buộc")
    .min(3, "Tên phải có ít nhất 3 ký tự"),
  phone: yup
    .string()
    .required("SĐT là bắt buộc")
    .matches(phoneRegExp, "Số điện thoại không hợp lệ"),
  tag: yup.string().oneOf(Object.values(ContactTag)).required(),
});

export default function EditContactScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  // Lấy chi tiết liên hệ
  const {data: contact, isLoading, error} = useQuery({
    queryKey: ["contact", id],
    queryFn: () => getContactById(id),
    enabled: !!id,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      tag: ContactTag.Friend,
    },
  });

  // Khi dữ liệu được tải → set default values
  React.useEffect(() => {
    if (contact) {
      reset({
        name: contact.name,
        phone: contact.phone,
        tag: contact.tag,
      });
    }
  }, [contact, reset]);

  // Mutation cập nhật
  const updateMutation = useMutation({
    mutationFn: (data: Omit<ContactFormData, "id">) => updateContact(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.setQueryData(["contact", id], updated);
      Alert.alert(
        "Thành công", 
        "Liên hệ đã được cập nhật!",
        [
          {
            text: "OK",
            onPress: () => {
              router.back();
            }
          }
        ]
      );
    },
    onError: (error) => {
      console.error("Update error:", error);
      Alert.alert("Lỗi", "Không thể cập nhật liên hệ.");
    },
  });

  // Giả lập hàm submit
  const onSubmit = (data: ContactFormData) => {
    // Gửi data trực tiếp vì không có id trong ContactFormData
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error || !contact) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ color: "red" }}>Không tìm thấy liên hệ.</Text>
      </View>
    );
  }

 return (
  <ContactForm
    control={control}
    errors={errors}
    onSubmit={handleSubmit(onSubmit)} 
    isEdit
  />
);

}
