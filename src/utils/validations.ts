export type CommonField = "name" | "email" | "phone" | "city";

export const validateCommonField = (
    field: CommonField,
    value: string
): string => {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
        return "Este campo es obligatorio.";
    }

    switch (field) {
        case "name":
            if (!/^\S+\s+\S+/.test(normalizedValue)) {
                return "Ingresá al menos tu nombre y apellido.";
            }
            if (normalizedValue.length < 7) {
                return "Ingresá al menos 7 caracteres.";
            }
            if (normalizedValue.length > 60) {
                return "El nombre no puede superar los 60 caracteres.";
            }
            if (!/^[\p{L}\s'-]+$/u.test(normalizedValue)) {
                return "Ingresá un nombre válido.";
            }
            break;

        case "email":
            if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(normalizedValue)) {
                return "Ingresá un correo electrónico válido.";
            }
            break;

        case "phone":
            if (!/^[0-9+() -]{7,20}$/.test(normalizedValue)) {
                return "Ingresá un teléfono válido (7 a 20 caracteres).";
            }
            break;

        case "city":
            if (normalizedValue.length < 2) {
                return "Ingresá una ciudad válida.";
            }
            if (!/^[\p{L}\s'-]+$/u.test(normalizedValue)) {
                return "Ingresá una ciudad válida.";
            }
            break;
    }

    return "";
};