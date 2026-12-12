import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET = 200;

const INITIAL_DEPENSES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(INITIAL_DEPENSES);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const [editId, setEditId] = useState<number | null>(null);

  const nextId = useRef(5);

  const total = depenses.reduce((s, d) => s + d.montant, 0);

  const totalValide = depenses
    .filter(d => d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const totalAttente = depenses
    .filter(d => !d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const reste = BUDGET - total;

  const depensesFiltrees =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter(d => !d.validee);

  const resetForm = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setEditId(null);
    setErreur('');
  };

  const enregistrer = () => {
    const nom = libelle.trim();
    const valeur = montant.trim().replace(',', '.');

    if (!nom) {
      setErreur('Veuillez saisir un libellé.');
      return;
    }

    if (!valeur) {
      setErreur('Veuillez saisir un montant.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(valeur)) {
      setErreur('Montant invalide. Maximum deux chiffres après la virgule.');
      return;
    }

    const prix = Number(valeur);

    if (!Number.isFinite(prix) || prix <= 0) {
      setErreur('Le montant doit être supérieur à zéro.');
      return;
    }

    if (editId !== null) {
      setDepenses(previous =>
        previous.map(d =>
          d.id === editId
            ? { ...d, libelle: nom, montant: prix, categorie }
            : d
        )
      );

      Alert.alert('Succès', 'Dépense modifiée avec succès.');
    } else {
      const nouvelleDepense: Depense = {
        id: nextId.current++,
        libelle: nom,
        montant: prix,
        categorie,
        validee: false,
      };

      setDepenses(previous => [...previous, nouvelleDepense]);

      Alert.alert('Succès', 'Dépense ajoutée avec succès.');
    }

    resetForm();
  };

  const modifier = (depense: Depense) => {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setEditId(depense.id);
    setErreur('');
  };

  const annuler = () => {
    resetForm();
  };

  const changerStatut = (id: number) => {
    setDepenses(previous =>
      previous.map(d =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  };

  const supprimer = (id: number) => {
    Alert.alert(
      'Confirmation',
      'Voulez-vous vraiment supprimer cette dépense ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            setDepenses(previous => previous.filter(d => d.id !== id));

            if (editId === id) {
              resetForm();
            }
          },
        },
      ]
    );
  };

  const renderDepense = ({ item }: { item: Depense }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.libelle}</Text>
          <Text style={styles.category}>{item.categorie}</Text>
        </View>

        <Text style={styles.price}>
          {item.montant.toFixed(2)} MAD
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <Text
          style={[
            styles.status,
            item.validee ? styles.validated : styles.pending,
          ]}
        >
          {item.validee ? 'Validée' : 'En attente'}
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={styles.actionButton}
            onPress={() => changerStatut(item.id)}
          >
            <Text style={styles.actionText}>
              {item.validee ? 'Attente' : 'Valider'}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.editButton]}
            onPress={() => modifier(item)}
          >
            <Text style={styles.actionText}>Modifier</Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => supprimer(item.id)}
          >
            <Text style={styles.actionText}>Supprimer</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={depensesFiltrees}
        keyExtractor={item => String(item.id)}
        renderItem={renderDepense}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>CampusBudget</Text>
              <Text style={styles.headerSubtitle}>
                Mes dépenses étudiantes
              </Text>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.mainStat}>
                <Text style={styles.mainStatLabel}>
                  Budget total utilisé
                </Text>

                <Text style={styles.mainStatValue}>
                  {total.toFixed(2)} MAD
                </Text>

                <Text style={styles.budgetText}>
                  {reste >= 0
                    ? `Budget restant : ${reste.toFixed(2)} MAD`
                    : `Budget dépassé de ${Math.abs(reste).toFixed(2)} MAD`}
                </Text>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Dépenses</Text>
                  <Text style={styles.statValue}>{depenses.length}</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Validées</Text>
                  <Text style={styles.statValue}>
                    {totalValide.toFixed(2)}
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>En attente</Text>
                  <Text style={styles.statValue}>
                    {totalAttente.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.form}>
              <Text style={styles.sectionTitle}>
                {editId !== null
                  ? 'Modifier une dépense'
                  : 'Nouvelle dépense'}
              </Text>

              <Text style={styles.label}>Libellé</Text>

              <TextInput
                style={styles.input}
                placeholder="Ex : Cahier, Transport..."
                value={libelle}
                onChangeText={setLibelle}
              />

              <Text style={styles.label}>Montant (MAD)</Text>

              <TextInput
                style={styles.input}
                placeholder="Ex : 25.50"
                value={montant}
                onChangeText={setMontant}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Catégorie</Text>

              <View style={styles.categoryRow}>
                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(cat => (
                  <Pressable
                    key={cat}
                    style={[
                      styles.categoryButton,
                      categorie === cat && styles.categorySelected,
                    ]}
                    onPress={() => setCategorie(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryButtonText,
                        categorie === cat && styles.selectedText,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {erreur !== '' && (
                <Text style={styles.error}>{erreur}</Text>
              )}

              <Pressable
                style={styles.submitButton}
                onPress={enregistrer}
              >
                <Text style={styles.submitText}>
                  {editId !== null ? 'Enregistrer' : 'Ajouter'}
                </Text>
              </Pressable>

              {editId !== null && (
                <Pressable
                  style={styles.cancelButton}
                  onPress={annuler}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>Mes dépenses</Text>

              <View style={styles.filterRow}>
                {(['Toutes', 'En attente'] as const).map(f => (
                  <Pressable
                    key={f}
                    style={[
                      styles.filterButton,
                      filtre === f && styles.filterSelected,
                    ]}
                    onPress={() => setFiltre(f)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        filtre === f && styles.filterTextSelected,
                      ]}
                    >
                      {f}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Aucune dépense à afficher.
          </Text>
        }
      />

      <Text style={styles.footer}>
        CampusBudget © 2026 - Gestion des dépenses étudiantes
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F5FA',
  },
  listContent: {
    paddingBottom: 15,
  },
  header: {
    backgroundColor: '#102D69',
    padding: 25,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#DCE7FF',
    fontSize: 15,
    marginTop: 5,
  },
  statsContainer: {
    padding: 15,
  },
  mainStat: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
  },
  mainStatLabel: {
    color: '#667085',
    fontSize: 14,
  },
  mainStatValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#102D69',
    marginVertical: 5,
  },
  budgetText: {
    color: '#16865B',
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#667085',
  },
  statValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#102D69',
    marginTop: 5,
  },
  form: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    padding: 18,
    borderRadius: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#102D69',
    marginBottom: 12,
  },
  label: {
    fontWeight: '600',
    color: '#344054',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 9,
    padding: 12,
    fontSize: 15,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  categoryButton: {
    flex: 1,
    padding: 11,
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 9,
    alignItems: 'center',
  },
  categorySelected: {
    backgroundColor: '#102D69',
    borderColor: '#102D69',
  },
  categoryButtonText: {
    color: '#344054',
    fontWeight: '600',
    fontSize: 12,
  },
  selectedText: {
    color: '#FFFFFF',
  },
  error: {
    color: '#D92D20',
    marginVertical: 8,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#102D69',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: '#E4E7EC',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelText: {
    color: '#344054',
    fontWeight: 'bold',
  },
  listHeader: {
    paddingHorizontal: 15,
    paddingTop: 22,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#E4E7EC',
  },
  filterSelected: {
    backgroundColor: '#102D69',
  },
  filterText: {
    color: '#344054',
    fontWeight: '600',
  },
  filterTextSelected: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    marginVertical: 6,
    padding: 15,
    borderRadius: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#102D69',
  },
  category: {
    color: '#667085',
    marginTop: 4,
  },
  price: {
    color: '#102D69',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardFooter: {
    marginTop: 12,
  },
  status: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  validated: {
    color: '#16865B',
  },
  pending: {
    color: '#D97706',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    backgroundColor: '#16865B',
    paddingVertical: 9,
    paddingHorizontal: 9,
    borderRadius: 7,
    flex: 1,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#2563EB',
  },
  deleteButton: {
    backgroundColor: '#DC2626',
  },
  emptyText: {
    textAlign: 'center',
    color: '#667085',
    padding: 30,
    fontSize: 15,
  },
  footer: {
    textAlign: 'center',
    padding: 10,
    color: '#667085',
    fontSize: 11,
  },
});