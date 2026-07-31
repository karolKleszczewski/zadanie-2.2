import React, { useState, useMemo } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';


// Stałe konfiguracyjne
const BIO_LIMIT = 150;

const palettes = {
  light: {
    background: '#F2F3F5',
    card: '#FFFFFF',
    text: '#1A1B1F',
    subtext: '#6B7280',
    border: '#E2E4E9',
    primary: '#4F46E5',
    primaryText: '#FFFFFF',
    danger: '#DC2626',
    dangerBg: '#FEE2E2',
    success: '#16A34A',
    successBg: '#DCFCE7',
    inputBg: '#F9FAFB',
    logoutBg: '#FEF2F2',
    logoutBorder: '#FCA5A5',
    switchOffBg: '#D1D5DB',
    switchOnBg: '#4F46E5',
  },
  dark: {
    background: '#111318',
    card: '#1C1F26',
    text: '#F3F4F6',
    subtext: '#9CA3AF',
    border: '#2A2D36',
    primary: '#818CF8',
    primaryText: '#111318',
    danger: '#F87171',
    dangerBg: '#3B1D1D',
    success: '#4ADE80',
    successBg: '#132B1D',
    inputBg: '#23262F',
    logoutBg: '#2A1616',
    logoutBorder: '#7F1D1D',
    switchOffBg: '#3A3D46',
    switchOnBg: '#818CF8',
  },
};

// Komponent wielokrotnego użytku: CustomSwitch

function CustomSwitch({ value, onValueChange, colors }) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={[
        switchStyles.track,
        { backgroundColor: value ? colors.switchOnBg : colors.switchOffBg },
      ]}
    >
      <View
        style={[
          switchStyles.thumb,
          { transform: [{ translateX: value ? 20 : 2 }] },
        ]}
      />
    </Pressable>
  );
}

const switchStyles = StyleSheet.create({
  track: {
    width: 46,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
  },
  thumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
});


// Komponent wielokrotnego użytku: FormField (etykieta + input + błąd)

function FormField({
  label,
  value,
  onChangeText,
  error,
  colors,
  placeholder,
  multiline,
  secureTextEntry,
  rightElement,
  keyboardType,
  helperText,
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[styles.fieldLabel, { color: colors.subtext }]}>{label}</Text>
      <View style={styles.fieldRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.subtext}
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            {
              backgroundColor: colors.inputBg,
              borderColor: error ? colors.danger : colors.border,
              color: colors.text,
              flex: 1,
            },
          ]}
        />
        {rightElement}
      </View>
      {helperText ? (
        <Text style={[styles.helperText, { color: colors.subtext }]}>
          {helperText}
        </Text>
      ) : null}
      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

// Komponent wielokrotnego użytku: SettingsRow
function SettingsRow({ label, description, colors, right, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      onPress={onPress}
      style={[styles.settingsRow, { borderBottomColor: colors.border }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingsLabel, { color: colors.text }]}>{label}</Text>
        {description ? (
          <Text style={[styles.settingsDescription, { color: colors.subtext }]}>
            {description}
          </Text>
        ) : null}
      </View>
      {right}
    </Wrapper>
  );
}

// Avatar (prosty, bez zewnętrznych bibliotek  inicjały użytkownika)

function Avatar({ name, colors }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?';

  return (
    <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
      <Text style={[styles.avatarText, { color: colors.primaryText }]}>
        {initials}
      </Text>
    </View>
  );
}

// Główny ekran

export default function App() {
  const [theme, setTheme] = useState('light');
  const colors = palettes[theme];
  const isDark = theme === 'dark';

  // Dane profilu wyświetlane na karcie (aktualizowane dopiero po zapisaniu)
  const [profile, setProfile] = useState({
    name: 'Agata Wiśniewska',
    city: 'Warszawa',
    bio: 'Pasjonatka gotowania i podróży pociągiem.',
  });

  // Stan formularza kontrolowanego
  const [form, setForm] = useState({
    name: 'Agata Wiśniewska',
    email: 'agata.wisniewska@example.com',
    city: 'Warszawa',
    bio: 'Pasjonatka gotowania i podróży pociągiem.',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text }
  const [showPassword, setShowPassword] = useState(false);

  // Ustawienia
  const [notifications, setNotifications] = useState(true);
  const [privacyPublic, setPrivacyPublic] = useState(false);

  const bioLength = form.bio.length;
  const bioOverLimit = bioLength > BIO_LIMIT;

  const updateField = (field) => (text) => {
    setForm((prev) => ({ ...prev, [field]: text }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Imię nie może być puste.';
    }

    if (!form.email.includes('@')) {
      newErrors.email = 'E-mail musi zawierać znak "@".';
    }

    if (form.bio.length > BIO_LIMIT) {
      newErrors.bio = `Bio przekracza limit ${BIO_LIMIT} znaków.`;
    }

    return newErrors;
  };

  const handleSave = () => {
    const newErrors = validate();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setStatusMessage({
        type: 'error',
        text: 'Popraw zaznaczone pola formularza przed zapisaniem.',
      });
      return;
    }

    setProfile({
      name: form.name.trim(),
      city: form.city.trim() || 'Nieznana lokalizacja',
      bio: form.bio.trim(),
    });

    setStatusMessage({
      type: 'success',
      text: 'Dane zostały zapisane pomyślnie.',
    });
  };

  const handleLogout = () => {
    setStatusMessage({ type: 'success', text: 'Zostałeś wylogowany.' });
  };

  const passwordToggleLabel = showPassword ? 'Ukryj' : 'Pokaż';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Nagłówek + przełącznik motywu */}
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: colors.text }]}>Panel użytkownika</Text>
          <View style={styles.themeToggleWrap}>
            <Text style={{ color: colors.subtext, marginRight: 8 }}>
              {isDark ? 'Ciemny' : 'Jasny'}
            </Text>
            <CustomSwitch
              value={isDark}
              onValueChange={(v) => setTheme(v ? 'dark' : 'light')}
              colors={colors}
            />
          </View>
        </View>

        {/* Karta profilu */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.profileRow}>
            <Avatar name={profile.name} colors={colors} />
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={[styles.profileName, { color: colors.text }]}>
                {profile.name}
              </Text>
              <Text style={[styles.profileCity, { color: colors.subtext }]}>
                {profile.city}
              </Text>
            </View>
          </View>
          <Text style={[styles.profileBio, { color: colors.text }]}>{profile.bio}</Text>
        </View>

        {/* Formularz edycji */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Edytuj dane</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FormField
            label="Imię"
            value={form.name}
            onChangeText={updateField('name')}
            placeholder="Wpisz imię i nazwisko"
            error={errors.name}
            colors={colors}
          />

          <FormField
            label="E-mail"
            value={form.email}
            onChangeText={updateField('email')}
            placeholder="adres@example.com"
            keyboardType="email-address"
            error={errors.email}
            colors={colors}
          />

          <FormField
            label="Miasto"
            value={form.city}
            onChangeText={updateField('city')}
            placeholder="Wpisz miasto"
            colors={colors}
          />

          <FormField
            label="Bio"
            value={form.bio}
            onChangeText={updateField('bio')}
            placeholder="Napisz kilka słów o sobie"
            multiline
            error={errors.bio}
            colors={colors}
            helperText={`${bioLength} / ${BIO_LIMIT} znaków`}
          />

          <FormField
            label="Hasło"
            value={form.password}
            onChangeText={updateField('password')}
            placeholder="Nowe hasło (opcjonalnie)"
            secureTextEntry={!showPassword}
            colors={colors}
            rightElement={
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                style={[styles.showHideButton, { borderColor: colors.border }]}
              >
                <Text style={{ color: colors.primary, fontSize: 13 }}>
                  {passwordToggleLabel}
                </Text>
              </Pressable>
            }
          />

          {statusMessage ? (
            <View
              style={[
                styles.statusBox,
                {
                  backgroundColor:
                    statusMessage.type === 'success' ? colors.successBg : colors.dangerBg,
                },
              ]}
            >
              <Text
                style={{
                  color: statusMessage.type === 'success' ? colors.success : colors.danger,
                  fontWeight: '600',
                }}
              >
                {statusMessage.text}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={[styles.saveButtonText, { color: colors.primaryText }]}>
              Zapisz zmiany
            </Text>
          </Pressable>
        </View>

        {/* Sekcja ustawień */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Ustawienia</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow
            label="Powiadomienia"
            description="Otrzymuj wiadomości push"
            colors={colors}
            right={
              <CustomSwitch
                value={notifications}
                onValueChange={setNotifications}
                colors={colors}
              />
            }
          />
          <SettingsRow
            label="Profil publiczny"
            description="Widoczność profilu dla innych"
            colors={colors}
            right={
              <CustomSwitch
                value={privacyPublic}
                onValueChange={setPrivacyPublic}
                colors={colors}
              />
            }
          />
          <SettingsRow
            label="Ciemny motyw"
            description="Przełącz wygląd aplikacji"
            colors={colors}
            right={
              <CustomSwitch
                value={isDark}
                onValueChange={(v) => setTheme(v ? 'dark' : 'light')}
                colors={colors}
              />
            }
          />
          <SettingsRow
            label="O aplikacji"
            description="Wersja 1.0.1"
            colors={colors}
            onPress={() =>
              setStatusMessage({
                type: 'success',
                text: 'Panel użytkownika — formularz, ustawienia i interakcja',
              })
            }
            right={<Text style={{ color: colors.subtext, fontSize: 18 }}>›</Text>}
          />
        </View>

        {/* Wyróżniona sekcja wylogowania */}
        <Pressable
          onPress={handleLogout}
          style={[
            styles.logoutBox,
            { backgroundColor: colors.logoutBg, borderColor: colors.logoutBorder },
          ]}
        >
          <Text style={[styles.logoutText, { color: colors.danger }]}>Wyloguj</Text>
        </Pressable>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// Style
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  themeToggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
  },
  profileCity: {
    fontSize: 14,
    marginTop: 2,
  },
  profileBio: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  showHideButton: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 10,
  },
  helperText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  statusBox: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingsLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingsDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  logoutBox: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
