import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

import { useAuth } from "@/hooks/useAuth";
import {
    getUserProfile,
    updateUserProfile,
} from "@/services/userServices";

interface FavoriteButtonProps {
    productId: string;
    className?: string;
}

const FavoriteButton = ({
    productId,
    className = "",
}: FavoriteButtonProps) => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setIsFavorite(false);
            setIsLoading(false);
            return;
        }

        try {
            const profile = getUserProfile(user.id);

            setIsFavorite(
                profile?.favoriteProductIds.includes(productId) ?? false
            );
        } catch (error) {
            console.error("Error al recuperar favoritos:", error);
            setIsFavorite(false);
        } finally {
            setIsLoading(false);
        }
    }, [user?.id, productId]);

    const handleToggleFavorite = () => {
        if (!isAuthenticated || !user) {
            navigate("/iniciar-sesion");
            return;
        }

        try {
            const profile = getUserProfile(user.id);

            if (!profile) {
                throw new Error("No se encontró el perfil del usuario.");
            }

            const updatedFavorites = isFavorite
                ? profile.favoriteProductIds.filter(id => id !== productId)
                : [...profile.favoriteProductIds, productId];

            updateUserProfile(user.id, {
                favoriteProductIds: updatedFavorites,
            });

            setIsFavorite(!isFavorite);

        } catch (error) {
            console.error("Error al actualizar favoritos:", error);
        }
    };

    return (
        <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={isLoading}
            aria-label={
                isFavorite
                    ? "Quitar de favoritos"
                    : "Agregar a favoritos"
            }
            aria-pressed={isFavorite}
            className={cn(`
                flex items-center justify-center size-10 lg:size-9 rounded-full bg-surface/90 backdrop-blur-sm
                border-[1.5px] hover:border-primary text-secondary transition-all duration-300 disabled:opacity-50
                hover:text-primary hover:scale-105 active:scale-95 active:duration-0 group
                ${isFavorite
                    ? "border-primary "
                    : "border-secondary "
                } ${className}
            `)}
        >
            <Heart
                size={19}
                strokeWidth={1.7}
                className={`
                    transition-all duration-300 group-active:duration-0
                    ${isFavorite
                        ? "fill-primary text-primary group-active:fill-accent group-active:text-accent"
                        : "fill-transparent group-active:fill-accent group-active:text-accent"
                    }
                `}
            />
        </button>
    );
};

export default FavoriteButton;