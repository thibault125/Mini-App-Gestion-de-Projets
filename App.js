import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const firebaseConfig = {
  apiKey: 'AIzaSyCL6DMipyn3PCDPF8hJS-cJo-3fyItwmLs',
  authDomain: 'mini-app-gestion-de-projets.firebaseapp.com',
  projectId: 'mini-app-gestion-de-projets',
  storageBucket: 'mini-app-gestion-de-projets.firebasestorage.app',
  messagingSenderId: '865972917654',
  appId: '1:865972917654:web:025440f917eb7e97d879b7',
};

const PROJECTS_URL = 'https://webcraft-api.vercel.app/data/projects.json';
const COURSES_URL = 'https://webcraft-api.vercel.app/data/courses.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const AuthStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
const ProjectStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function PrimaryButton({ title, onPress, loading, variant = 'primary' }) {
  return (
    <TouchableOpacity
      style={[styles.button, variant === 'secondary' && styles.buttonSecondary]}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={loading}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{title}</Text>}
    </TouchableOpacity>
  );
}

function Chip({ label, tone = 'blue' }) {
  return <Text style={[styles.chip, tone === 'green' && styles.chipGreen]}>{label}</Text>;
}

function LoginScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';

  async function handleSubmit() {
    setMessage('');

    if (!email.trim() || !password.trim()) {
      setMessage('Merci de renseigner un email et un mot de passe.');
      return;
    }

    try {
      setLoading(true);
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error) {
      console.log('Erreur Auth Firebase :', error);
      setMessage(getAuthErrorMessage(error.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.authContainer}
    >
      <StatusBar style="light" />
      <View style={styles.authPanel}>
        <Text style={styles.brand}>WebCraft Academy</Text>
        <Text style={styles.authTitle}>{isSignup ? 'Creation de compte' : 'Connexion'}</Text>
        <Text style={styles.authSubtitle}>Accede aux projets et aux formations de l'ecole.</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#8ea2bd"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Mot de passe"
          placeholderTextColor="#8ea2bd"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {message ? <Text style={styles.errorText}>{message}</Text> : null}

        <PrimaryButton
          title={isSignup ? "S'inscrire" : 'Se connecter'}
          onPress={handleSubmit}
          loading={loading}
        />
        <TouchableOpacity
          style={styles.switchMode}
          onPress={() => {
            setMode(isSignup ? 'login' : 'signup');
            setMessage('');
          }}
        >
          <Text style={styles.switchModeText}>
            {isSignup ? 'J ai deja un compte' : 'Creer un compte'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function getAuthErrorMessage(code) {
  if (code === 'auth/configuration-not-found') return 'Firebase Auth n est pas active pour ce projet.';
  if (code === 'auth/operation-not-allowed') return 'La connexion Email/Mot de passe n est pas activee dans Firebase.';
  if (code === 'auth/invalid-email') return 'Adresse email invalide.';
  if (code === 'auth/weak-password') return 'Le mot de passe doit contenir au moins 6 caracteres.';
  if (code === 'auth/email-already-in-use') return 'Cet email est deja utilise.';
  if (code === 'auth/invalid-credential') return 'Email ou mot de passe incorrect.';
  if (code === 'auth/invalid-api-key' || code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') {
    return 'La cle API Firebase dans App.js est invalide. Recopie le bloc firebaseConfig depuis Firebase.';
  }
  if (code === 'auth/network-request-failed') return 'Connexion reseau impossible. Verifie Internet puis reessaie.';
  if (code === 'auth/too-many-requests') return 'Trop de tentatives. Patiente quelques minutes puis reessaie.';
  return `Impossible de finaliser la demande (${code || 'erreur inconnue'}).`;
}

function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>Bienvenue</Text>
        <Text style={styles.title}>Tableau de bord</Text>
        <Text style={styles.paragraph}>
          Consulte les projets en cours de l'ecole et le catalogue de formations propose par
          WebCraft Academy.
        </Text>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>8</Text>
            <Text style={styles.summaryLabel}>projets clients</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>10</Text>
            <Text style={styles.summaryLabel}>formations</Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.sectionTitle}>Navigation demandee</Text>
          <Text style={styles.paragraph}>
            Cette application protege le contenu par Firebase Auth, puis affiche une navigation
            par onglets avec un Stack imbrique dans l'onglet Projets.
          </Text>
        </View>

        <PrimaryButton title="Se deconnecter" onPress={() => signOut(auth)} variant="secondary" />
      </ScrollView>
    </SafeAreaView>
  );
}

function ProjectsListScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(PROJECTS_URL);
        if (!response.ok) throw new Error('Statut HTTP ' + response.status);
        const data = await response.json();
        setProjects(data.projects || []);
      } catch (fetchError) {
        console.log('Erreur API Projets :', fetchError);
        setError('Impossible de charger les projets.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) return <CenteredState label="Chargement des projets..." />;
  if (error) return <CenteredState label={error} danger />;

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={projects}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <Text style={styles.kicker}>API 1</Text>
            <Text style={styles.title}>Liste des projets</Text>
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('ProjectDetail', { project: item })}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>{item.client} - {item.year}</Text>
              <View style={styles.rowWrap}>
                <Chip label={item.category} />
                {item.technologies.slice(0, 2).map((tech) => (
                  <Chip key={tech} label={tech} tone="green" />
                ))}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

function ProjectDetailScreen({ route }) {
  const { project } = route.params;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: project.image }} style={styles.heroImage} />
        <Text style={styles.kicker}>{project.category}</Text>
        <Text style={styles.title}>{project.title}</Text>
        <Text style={styles.cardMeta}>{project.client} - {project.duration} - {project.year}</Text>
        <Text style={styles.paragraph}>{project.description}</Text>

        <Text style={styles.sectionTitle}>Technologies</Text>
        <View style={styles.rowWrap}>
          {project.technologies.map((tech) => <Chip key={tech} label={tech} />)}
        </View>

        <Text style={styles.sectionTitle}>Fonctionnalites</Text>
        {project.features.map((feature) => (
          <Text key={feature} style={styles.bullet}>- {feature}</Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function CoursesScreen() {
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(COURSES_URL);
        if (!response.ok) throw new Error('Statut HTTP ' + response.status);
        const data = await response.json();
        setCourses(data.courses || []);
      } catch (fetchError) {
        console.log('Erreur API Formations :', fetchError);
        setError('Impossible de charger les formations.');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const categories = useMemo(
    () => ['Tous', ...Array.from(new Set(courses.map((course) => course.category)))],
    [courses]
  );
  const filteredCourses = selectedCategory === 'Tous'
    ? courses
    : courses.filter((course) => course.category === selectedCategory);

  if (loading) return <CenteredState label="Chargement des formations..." />;
  if (error) return <CenteredState label={error} danger />;

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={filteredCourses}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <Text style={styles.kicker}>API 2</Text>
            <Text style={styles.title}>Catalogue formations</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterBar}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.filterButton,
                    selectedCategory === category && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedCategory === category && styles.filterTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.courseCard}>
            <Image source={{ uri: item.image }} style={styles.courseImage} />
            <View style={styles.courseBody}>
              <View style={styles.rowBetween}>
                <Chip label={item.level} />
                <Text style={styles.price}>{item.price} EUR</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>{item.instructor} - {item.duration}</Text>
              <Text style={styles.smallText} numberOfLines={3}>{item.description}</Text>
              <View style={styles.rowWrap}>
                <Chip label={item.category} tone="green" />
                <Chip label={item.available ? 'Disponible' : 'Bientot'} />
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function CenteredState({ label, danger }) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.centered}>
        {!danger ? <ActivityIndicator size="large" color="#2563eb" /> : null}
        <Text style={[styles.centeredText, danger && styles.errorText]}>{label}</Text>
      </View>
    </SafeAreaView>
  );
}

function ProjectsStackNavigator() {
  return (
    <ProjectStack.Navigator>
      <ProjectStack.Screen name="ProjectsList" component={ProjectsListScreen} options={{ title: 'Projets' }} />
      <ProjectStack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={{ title: 'Detail projet' }} />
    </ProjectStack.Navigator>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen name="Accueil" component={HomeScreen} options={{ tabBarIcon: () => <Text>AC</Text> }} />
      <Tab.Screen name="Projets" component={ProjectsStackNavigator} options={{ tabBarIcon: () => <Text>PR</Text> }} />
      <Tab.Screen name="Formations" component={CoursesScreen} options={{ tabBarIcon: () => <Text>FO</Text> }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  return (
    <SafeAreaProvider>
      {initializing ? (
        <CenteredState label="Verification de la session..." />
      ) : (
        <NavigationContainer>
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              <RootStack.Screen name="AppStack" component={AppTabs} />
            ) : (
              <RootStack.Screen name="AuthStack" component={AuthNavigator} />
            )}
          </RootStack.Navigator>
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
    backgroundColor: '#0f172a',
  },
  authPanel: {
    borderRadius: 8,
    padding: 22,
    backgroundColor: '#172033',
    borderWidth: 1,
    borderColor: '#2f3d56',
  },
  brand: {
    color: '#38bdf8',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  authTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  authSubtitle: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 22,
  },
  input: {
    minHeight: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    marginBottom: 12,
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: 16,
  },
  button: {
    minHeight: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: '#475569',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  switchMode: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  switchModeText: {
    color: '#93c5fd',
    fontWeight: '700',
  },
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 18,
    paddingBottom: 34,
  },
  listContent: {
    padding: 18,
    paddingBottom: 34,
  },
  kicker: {
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    color: '#0f172a',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 10,
  },
  paragraph: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 18,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  summaryNumber: {
    fontSize: 30,
    fontWeight: '900',
    color: '#0f172a',
  },
  summaryLabel: {
    color: '#64748b',
    fontWeight: '700',
  },
  infoBox: {
    borderRadius: 8,
    padding: 16,
    backgroundColor: '#e0f2fe',
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 10,
    marginBottom: 10,
  },
  card: {
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#cbd5e1',
  },
  cardBody: {
    padding: 14,
  },
  cardTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
  },
  cardMeta: {
    color: '#64748b',
    fontSize: 14,
    marginBottom: 10,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  chip: {
    overflow: 'hidden',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '800',
  },
  chipGreen: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  heroImage: {
    width: '100%',
    height: 230,
    borderRadius: 8,
    backgroundColor: '#cbd5e1',
    marginBottom: 16,
  },
  bullet: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 24,
  },
  filterBar: {
    gap: 8,
    paddingVertical: 8,
    marginBottom: 8,
  },
  filterButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  filterButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterText: {
    color: '#1d4ed8',
    fontWeight: '800',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  courseCard: {
    flexDirection: 'row',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
    overflow: 'hidden',
  },
  courseImage: {
    width: 110,
    backgroundColor: '#cbd5e1',
  },
  courseBody: {
    flex: 1,
    padding: 13,
  },
  smallText: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  price: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  centeredText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  tabBar: {
    borderTopColor: '#e2e8f0',
    height: 64,
    paddingBottom: 8,
    paddingTop: 6,
  },
});
