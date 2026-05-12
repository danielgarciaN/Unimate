import { FIRESTORE_DB } from "./config.js";
import { collection, getDocs } from "firebase/firestore";

export async function obtenerNombresDeUniversidades() {
  try {
    const universidadesRef = collection(FIRESTORE_DB, "university");
    const snapshot = await getDocs(universidadesRef);

    if (snapshot.empty) {
      alert('No se encontraron documentos en la colección "university".');
      return [];
    }

    const names = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      names.push({ id: doc.id, name: data.name });
    });

    return names;
  } catch (error) {
    alert(error);
    return [];
  }
}
