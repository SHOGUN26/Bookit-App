"use client";
import Wrapper from "@/app/components/Wrapper";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import React, { use, useEffect, useState } from "react";
import Notification from "@/app/components/Notification";

interface Employee {
  id: string;
  email: string;
  givenName: string | null;
  familyName: string | null;
}

const page = ({ params }: { params: Promise<{ companyId: string }> }) => {
  const { companyId } = use(params);
  const { user } = useKindeBrowserClient();
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [notification, setNotification] = useState<string>("");
  const closeNotification = () => {
    setNotification("");
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/companies", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: params.companyId,
          creatorEmail: user?.email,
          employeeEmail: employeeEmail,
          action: "ADD",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotification("Employé ajouté avec succès");
        fetchEmployees();
      } else {
        setNotification(`${data.message}`);
      }
      setEmployeeEmail("");
    } catch (error) {
      console.error(error);
      setNotification("Erreur interne du serveur");
    }
  };

  const handleRemoveEmployee = async (employeeEmail: string) => {
    try {
      const response = await fetch("/api/companies", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: params.companyId,
          creatorEmail: user?.email,
          employeeEmail: employeeEmail,
          action: "DELETE",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotification("Employé supprimé avec succès");
        fetchEmployees();
      } else {
        setNotification(`${data.message}`);
      }
      setEmployeeEmail("");
    } catch (error) {
      console.error(error);
      setNotification("Erreur interne du serveur");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [companyId]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`/api/employees?companyId=${companyId}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      const data = await response.json();
      setEmployees(data.employees);
      setCompanyName(data.companyName);
      setLoading(false);
      console.log(data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Wrapper>
      {notification && (
        <Notification
          message={notification}
          onclose={closeNotification}
        ></Notification>
      )}

      <div>
        {loading ? (
          <div className="text-center mt-32">
            <span className="loading loading-spinner loading-lg"></span>
          </div>
        ) : (
          <div>
            <div className="badge badge-outline badge-secondary mb-2">
              {companyName}
            </div>

            <h1 className="text-2xl mb-4">Ajouter un nouvel employé</h1>
            <form onSubmit={handleAddEmployee}>
              <div className="mb-4 flex flex-row">
                <input
                  type="email"
                  placeholder="Email de l'employé"
                  value={employeeEmail}
                  onChange={(e) => setEmployeeEmail(e.target.value)}
                  className="input input-bordered max-w-xs"
                  required
                />
                <button
                  type="submit"
                  className="btn btn-secondary ml-2 rounded-md"
                >
                  {" "}
                  Ajouter l&#39;employé
                </button>
              </div>
            </form>

            <h1 className="text-2xl mb-4">Liste des employés</h1>
            <div className="mt-4">
              {employees.length > 0 ? (
                <ol className="divide-base-200 divide-y">
                  {employees.map((employee) => {
                    const hasFullname =
                      employee.givenName && employee.familyName;
                    return (
                      <li
                        key={employee.id}
                        className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between"
                      >
                        <div className="flex items-center md:mb-0">
                          {/* Point animé */}
                          <span
                            className={`relative flex h-3 w-3 mr-2 rounded-full ${
                              hasFullname ? "bg-green-500" : "bg-red-500"
                            }`}
                          >
                            <span
                              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                                hasFullname ? "bg-green-500" : "bg-red-500"
                              }`}
                            ></span>
                            <span className="relative inline-flex h-3 w-3 rounded-full"></span>
                          </span>

                          <div>
                            <span className="font-bold">{employee.email}</span>
                            <div className="md:mb-0 italic mt-1 text-gray-400">
                              {hasFullname
                                ? `${employee.givenName} ${employee.familyName}`
                                : "Pas encore inscrit"}
                            </div>
                            <button
                              onClick={() =>
                                handleRemoveEmployee(employee.email)
                              }
                              className="btn btn-outline btn-secondary btn-sm mt-2 md:mt-0 flex md:hidden rounded-md"
                            >
                              Enlever
                            </button>
                          </div>
                        </div>

                        <div>
                          <button
                            onClick={() => handleRemoveEmployee(employee.email)}
                            className="btn btn-outline btn-secondary btn-sm mt-2 md:mt-0 md:flex hidden rounded-md"
                          >
                            Enlever
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p>Aucun employés trouvé.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Wrapper>
  );
};

export default page;
