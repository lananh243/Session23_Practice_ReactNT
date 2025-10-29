// app/(tabs)/(contacts)/add.tsx
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import ContactForm from "../../../components/ContactForm";
import { ContactFormData, ContactTag } from "../../../types";
import { createContact } from "@/apis/contact.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

// Regex chuẩn cho SĐT Việt Nam
const phoneRegExp = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;


// Định nghĩa schema validation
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

export default function AddContactScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      tag: ContactTag.Friend,
    },
  });

  // Them mới liên hệ
  const addContact = useMutation({
    mutationFn: createContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      Alert.alert("Thành công", "Đã thêm liên hệ mới.");
      router.back();
    },
    onError: () => {
      Alert.alert("Lỗi", "Không thể thêm liên hệ.");
    },
  });
  // Giả lập hàm submit
  const onSubmit = (data: ContactFormData) => {
    console.log("Dữ liệu thêm mới (UI-only):", data);
    addContact.mutate(data);
  };

  return (
    <ContactForm
      control={control}
      errors={errors}
      onSubmit={handleSubmit(onSubmit)}
      isEdit={false}
      loading={addContact.isPending}
    />
  );
}
