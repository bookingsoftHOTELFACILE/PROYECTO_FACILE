from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, Literal
from datetime import date
import re

# --- Schemas de Huéspedes (existentes) ---

class UserRegistro(BaseModel):
    nombre: str
    documento: str
    telefono: str
    correo: str
    empresa: Optional[str] = None
    password: Optional[str] = None

class UserSocialAuth(BaseModel):
    proveedor: str = Field(..., description="google o apple")
    nombre: str = Field(..., description="Nombre completo del usuario")
    correo: str = Field(..., description="Correo electrónico del usuario")
    documento: Optional[str] = Field(None, description="Documento o identificador social")
    telefono: Optional[str] = Field(None, description="Teléfono de contacto")
    empresa: Optional[str] = Field(None, description="Empresa u origen")

class GuestLoginRequest(BaseModel):
    documento_o_correo: str
    password: Optional[str] = None

class GuestRecuperarRequest(BaseModel):
    correo_o_documento: str

class GuestRestablecerRequest(BaseModel):
    correo_o_documento: str
    nueva_password: str

class ReservaCreate(BaseModel):
    # P1-1.4: id_huesped deja de ser obligatorio porque el walk-in puede traer el
    # alta del huésped en el mismo payload. Se exige exactamente uno de los dos
    # (id_huesped o nuevo_huesped) en la ruta, dentro de una única transacción.
    id_huesped: Optional[int] = Field(None, description="Huésped existente que se aloja")
    id_habitacion: int
    fecha_entrada: str
    fecha_salida: str
    # RN-011.4: el número de personas no puede superar la capacidad de la unidad.
    # RF-011: campo obligatorio, debe ser mayor a cero.
    numero_personas: int = Field(..., ge=1, description="Número de personas (mín. 1, no puede superar la capacidad de la unidad)")
    # HU-005 / CA-005.2: registro de check-in directo para llegadas sin reserva previa
    # (walk-in). Requiere rol operativo en el endpoint; el público siempre queda en False.
    checkin_inmediato: bool = False
    # P1-1.4: alta atómica del huésped nuevo en la MISMA transacción que la reserva.
    nuevo_huesped: Optional[UserRegistro] = Field(
        None,
        description="Datos del huésped a dar de alta junto con la reserva (walk-in sin registro previo)."
    )


class ReservaEstadoUpdate(BaseModel):
    """HU-005: transición de estado de la reserva (check-in / check-out)."""
    estado: Literal['Check-In', 'Completada']


class ReservaUpdate(BaseModel):
    """
    Modificación de una reserva existente.

    Todos los campos son opcionales: sólo se aplican los enviados. Las fechas se
    validan igual que en el alta (salida > entrada) y el rango resultante vuelve a
    pasar por el constraint GiST, de modo que no puede introducirse un solapamiento.
    """
    fecha_entrada: Optional[str] = Field(None, description="Nueva fecha de entrada (AAAA-MM-DD)")
    fecha_salida: Optional[str] = Field(None, description="Nueva fecha de salida (AAAA-MM-DD)")
    id_habitacion: Optional[int] = Field(None, ge=1, description="Nueva unidad asignada a la reserva")
    observaciones: Optional[str] = Field(None, max_length=300, description="Notas internas de la reserva")


# --- Schemas de Pagos ---

PAGO_METODOS = Literal[
    'Efectivo',
    'Tarjeta de crédito',
    'Tarjeta de débito',
    'PSE',
    'Nequi',
    'Transferencia',
    'Bono',
]


class PagoCreate(BaseModel):
    """Alta de un cobro sobre el folio de una reserva."""
    monto: float = Field(..., gt=0, description="Monto a cobrar en COP; no puede superar el saldo pendiente")
    metodo: PAGO_METODOS = Field(..., description="Medio de pago empleado en el cobro")
    referencia: Optional[str] = Field(
        None, max_length=80,
        description="Referencia del comprobante interno (nro. de operación, terminal, recibo...)"
    )


# --- Schemas de Empleados / Autenticación (Sprint 1) ---

ROLES_ASIGNABLES = Literal[
    'Recepcionista 24h',
    'Ama de llaves',
    'Personal de mantenimiento'
]

ROLES_VALIDOS = Literal[
    'Administrador',
    'Recepcionista 24h',
    'Ama de llaves',
    'Personal de mantenimiento'
]

TIPOS_DOCUMENTO = Literal[
    'Cédula de ciudadanía',
    'Pasaporte',
    'Cédula de extranjería',
    'PPT',
    'Otro'
]

class EmpleadoRegistro(BaseModel):
    """
    Payload para registrar un nuevo empleado (CA-001.x).
    Campos obligatorios según CA-001.1: tipo_documento, numero_documento, nombre, correo,
    usuario, contrasena. El rol y tipo_documento tienen valores por defecto.
    """
    # CA-001.1: campos de identidad personal
    tipo_documento: Optional[TIPOS_DOCUMENTO] = 'Cédula de ciudadanía'  # CA-001.5
    numero_documento: str                                                  # CA-001.3
    nombre: str
    correo: EmailStr                                                       # CA-001.4
    # Credenciales de acceso al sistema
    usuario: str
    contrasena: str
    # CA-001.7: rol por defecto si no se especifica (roles asignables operativos)
    rol: Optional[ROLES_ASIGNABLES] = 'Recepcionista 24h'


class LoginRequest(BaseModel):
    """Payload para inicio de sesión con usuario y contraseña (CA-002.x)."""
    usuario: str
    contrasena: str

class TokenResponse(BaseModel):
    """Respuesta exitosa de login con el JWT."""
    access_token: str
    token_type: str = "bearer"

class Huesped(BaseModel):
    nombres: str
    documento: str
    correo: str
    fecha_nacimiento: date
    fecha_referencia: Optional[date] = None

    # REGLA 1: validar formato de correo con Regex
    @field_validator('correo')
    @classmethod
    def validar_formato_correo(cls, valor: str) -> str:
        patron = r'^[\w\.-]+@[\w\.-]+\.[a-zA-Z]{2,}$'
        if not re.match(patron, valor.strip()):
            raise ValueError("El formato del correo electronico es invalido")
        return valor.strip().lower()

    # REGLA 2: validar mayoria de edad (minimo 18 años)
    @field_validator('fecha_nacimiento')
    @classmethod
    def validar_mayoria_edad(cls, fecha_nac: date, info) -> date:
        ref = info.data.get('fecha_referencia') or date.today()
        edad = ref.year - fecha_nac.year - ((ref.month, ref.day) < (fecha_nac.month, fecha_nac.day))

        if edad < 18:
            raise ValueError("El huesped debe ser mayor de edad (minimo 18 años).")
        return fecha_nac


CAPACIDADES_POR_TIPO = {
    "Dúplex": 3,
    "Dobles": 4,
    "Familiar": 6,
    "Familiares": 6,
    "Habitaciones": 2,
}


def habitacion_a_dto(fila) -> dict:
    """Convierte una fila de BD (dict RealDictCursor o tupla) al DTO de habitación."""
    if isinstance(fila, dict):
        return {
            "id_habitacion": fila["id_habitacion"],
            "numero": fila["numero"],
            "tipo": fila["tipo"],
            "capacidad": int(fila["capacidad"]),
            "precio_noche": validar_precio_noche(fila["precio_noche"]),
            "estado": fila["estado"],
            "modificado_por": fila.get("modificado_por") or "",
            "detalle_mantenimiento": fila.get("detalle_mantenimiento") or "",
        }
    return {
        "id_habitacion": fila[0],
        "numero": fila[1],
        "tipo": fila[2],
        "capacidad": int(fila[3]),
        "precio_noche": validar_precio_noche(fila[4]),
        "estado": fila[5],
        "modificado_por": fila[6] or "",
        "detalle_mantenimiento": fila[7] or "",
    }


def validar_capacidad_habitacion(tipo: str, huespedes: int) -> bool:
    if tipo not in CAPACIDADES_POR_TIPO:
        raise ValueError(f"El tipo de habitación '{tipo}' no es válido.")

    if huespedes < 1:
        raise ValueError("La habitación debe tener al menos 1 huésped.")

    capacidad_maxima = CAPACIDADES_POR_TIPO[tipo]
    if huespedes > capacidad_maxima:
        raise ValueError(
            f"Sobrecupo: la habitación '{tipo}' permite máximo {capacidad_maxima} huéspedes."
        )

    return True


def validar_precio_noche(precio) -> float:
    if isinstance(precio, bool) or (
        not isinstance(precio, (int, float)) and not hasattr(precio, "__float__")
    ):
        raise ValueError("El precio por noche debe ser un valor numérico.")

    try:
        precio_limpio = float(precio)
    except (TypeError, ValueError):
        raise ValueError("El precio por noche debe ser un valor numérico.")

    if precio_limpio <= 0:
        raise ValueError("El precio por noche debe ser mayor a cero.")

    return round(precio_limpio, 2)

