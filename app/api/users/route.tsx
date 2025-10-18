import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { email, familyName, givenName } = await request.json();
    //vérifiez si les champs requis sont présents
    if (!email || !familyName || !givenName) {
      return NextResponse.json(
        { error: "Missing required fileds" },
        { status: 400 }
      );
    }
    //vérifiez si l'utilisateur existe dans la base de données
    let user = await prisma.user.findUnique({
      where: { email },
    });
    //Si l'utlisateur n'existe pas, le créer
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          familyName,
          givenName,
        },
      });
    } else {
      //mettre à jour si familyName ou givenName sont null
      if (user.familyName == null || user.givenName == null) {
        user = await prisma.user.update({
          where: { email },
          data: {
            familyName: user.familyName ?? familyName,
            givenName: user.givenName ?? givenName,
          },
        });
      }
    }
    //vérifiez sur l'utlisateur est associé à une entreprise
    const company = await prisma.company.findFirst({
      where: {
        employees: {
          some: {
            id: user.id,
          },
        },
      },
    });
    //renvoie l'ID de l'entreprise si l'utlisateur y est associé,sinon "nope"
    if (company) {
      return NextResponse.json({ companyId: company.id });
    } else {
      return NextResponse.json({ message: "nope" });
    }
  } catch (error) {
    console.error("Error Api User", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
