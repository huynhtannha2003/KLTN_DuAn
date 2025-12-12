import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';

const ConfirmDialog = ({ isOpen, toggle, title, message, onConfirm, confirmText = "OK", cancelText = "Hủy" }) => {
  const handleConfirm = () => {
    onConfirm();
    toggle();
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle} style={{
        backgroundColor: '#f8f9fa',
        borderBottom: '1px solid #dee2e6',
        padding: '15px 20px'
      }}>
        <div style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#2c3e50',
          display: 'flex',
          alignItems: 'center'
        }}>
          <i className="fas fa-question-circle" style={{
            marginRight: '10px',
            color: '#3498db',
            fontSize: '20px'
          }}></i>
          {title}
        </div>
      </ModalHeader>
      <ModalBody style={{
        padding: '25px 20px',
        fontSize: '16px',
        lineHeight: '1.5',
        color: '#495057'
      }}>
        {message}
      </ModalBody>
      <ModalFooter style={{
        backgroundColor: '#f8f9fa',
        borderTop: '1px solid #dee2e6',
        padding: '15px 20px',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px'
      }}>
        <Button 
          color="success" 
          onClick={handleConfirm}
          style={{
            backgroundColor: '#28a745',
            borderColor: '#28a745',
            padding: '8px 20px',
            fontWeight: '500',
            borderRadius: '25px',
            minWidth: '80px'
          }}
        >
          {confirmText}
        </Button>
        <Button 
          color="secondary" 
          onClick={toggle}
          style={{
            backgroundColor: '#6c757d',
            borderColor: '#6c757d',
            padding: '8px 20px',
            fontWeight: '500',
            borderRadius: '25px',
            minWidth: '80px'
          }}
        >
          {cancelText}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ConfirmDialog;