package cl.levelup.backend.service;

import cl.levelup.backend.controller.ContactoRequest;
import cl.levelup.backend.model.MensajeContacto;
import cl.levelup.backend.repository.MensajeContactoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class ContactoService {
    private final MensajeContactoRepository repository;

    public ContactoService(MensajeContactoRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void enviar(ContactoRequest request) {
        repository.save(new MensajeContacto(
                request.nombre().strip(),
                request.email().strip().toLowerCase(Locale.ROOT),
                request.mensaje().strip()
        ));
    }
}
