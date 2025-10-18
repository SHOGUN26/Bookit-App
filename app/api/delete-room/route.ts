import { NextResponse } from "next/server";

// ✅ Cette route supprime l'image et la salle associée
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { roomId, imageUrl } = body;

    if (!roomId) {
      return NextResponse.json(
        { message: "roomId est requis" },
        { status: 400 }
      );
    }

    // 🧹 Étape 1 : Supprimer d'abord l'image sur EdgeStore
    if (imageUrl) {
      try {
        await fetch("/api/edgestore-delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl }),
        });
      } catch (error) {
        console.error("Erreur suppression image EdgeStore :", error);
      }
    }

    // 🧹 Étape 2 : Supprimer la salle dans la base de données via ton API rooms
    const response = await fetch("/api/rooms", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Erreur API /api/rooms :", errorData);
      return NextResponse.json(
        { message: "Erreur lors de la suppression de la salle." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Salle supprimée avec succès !" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur API Delete Room:", error);
    return NextResponse.json(
      { message: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}
