import React, { useState } from "react";
import { View, Text, TextInput, Alert, Pressable, ActivityIndicator } from "react-native";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signup } from "../services/auth";
import { useAuthStore } from "../store/useAuthStore";

const schema = z.object({
  name: z.string().min(2, "Min 2 chars"),
  email: z.string().email("Invalid email"),
  password: z.string().min(4, "Min 4 chars"),
});
type FormData = z.infer<typeof schema>;

export default function SignupScreen({ navigation }: any) {
  const { register, setValue, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    register("name"); register("email"); register("password");
  }, [register]);

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      const { token, user } = await signup(data.name, data.email, data.password);
      setSession(token, user);
    } catch (e: any) {
      Alert.alert("Signup failed", e.message);
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 16 }}>Create account</Text>

      <Text style={{ marginBottom: 6, fontWeight: "600" }}>Name</Text>
      <TextInput
        autoCapitalize="words"
        onChangeText={(t) => setValue("name", t)}
        style={{ borderWidth: 1, borderColor: errors.name ? "crimson" : "#ccc", borderRadius: 8, padding: 12, marginBottom: 8 }}
      />
      {errors.name && <Text style={{ color: "crimson", marginBottom: 8 }}>{errors.name.message}</Text>}

      <Text style={{ marginBottom: 6, fontWeight: "600" }}>Email</Text>
      <TextInput
        autoCapitalize="none"
        keyboardType="email-address"
        onChangeText={(t) => setValue("email", t)}
        style={{ borderWidth: 1, borderColor: errors.email ? "crimson" : "#ccc", borderRadius: 8, padding: 12, marginBottom: 8 }}
      />
      {errors.email && <Text style={{ color: "crimson", marginBottom: 8 }}>{errors.email.message}</Text>}

      <Text style={{ marginBottom: 6, fontWeight: "600" }}>Password</Text>
      <TextInput
        secureTextEntry
        onChangeText={(t) => setValue("password", t)}
        style={{ borderWidth: 1, borderColor: errors.password ? "crimson" : "#ccc", borderRadius: 8, padding: 12, marginBottom: 8 }}
      />
      {errors.password && <Text style={{ color: "crimson", marginBottom: 8 }}>{errors.password.message}</Text>}

      <Pressable
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
        style={{ backgroundColor: "#1E40AF", padding: 14, borderRadius: 10, alignItems: "center" }}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "white", fontWeight: "700" }}>Sign up</Text>}
      </Pressable>

      <Pressable style={{ marginTop: 16 }} onPress={() => navigation.navigate("Login")}>
        <Text>Already have an account? <Text style={{ color: "#1E40AF" }}>Log in</Text></Text>
      </Pressable>
    </View>
  );
}
