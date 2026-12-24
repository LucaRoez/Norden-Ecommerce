

interface FieldErrorProps {
    error?: string;
    touched?: boolean;
}

export const FieldError = ({ error, touched }: FieldErrorProps) => {
    if (!error || !touched) return null;

    return (
        <p role="alert" className="text-sm text-destructive">
            {error}
        </p>
    );
};